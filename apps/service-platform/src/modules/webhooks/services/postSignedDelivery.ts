import { attempt, err, type IResult } from "@fundusstack/core";
import { postWebhook, signWebhook } from "@fundusstack/events-server";
import { formatTraceparent } from "@fundusstack/server";
import { withoutTraceContext } from "../../../services/withoutTraceContext.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { AttemptOutcome } from "../interfaces/AttemptOutcome.ts";
import type { SignedPostInput } from "../interfaces/SignedPostInput.ts";
import type { SignedRequest } from "../interfaces/SignedRequest.ts";
import { postThroughWayOut } from "./postThroughWayOut.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Posts an event with the Standard Webhooks headers (`webhook-id` = event
 * id, `webhook-timestamp`, `webhook-signature` with one signature per
 * secret) and tells how it went: a `2xx` succeeds, anything else, no
 * answer within `durations.webhookTimeout` or a refused address fails. A
 * service of the operator gets the event's `traceparent` and the
 * `traceparent` header of the delivery's span, so it continues the trace; a
 * tenant's endpoint gets neither, nor `tracestate` (policy § 10.7 (2)). With
 * `platform.wayOut`, a tenant's endpoint is called through the way out of the
 * gateway; the services of the operator are called directly.
 *
 * @param context - The application, in the span of the attempt.
 * @param input - The endpoint, the event and the secrets.
 * @returns How the attempt ended; a post that failed or threw is a failed attempt.
 */
export async function postSignedDelivery(
  context: ApplicationContext,
  input: SignedPostInput,
): Promise<AttemptOutcome> {
  const request = signedRequestOf(context, input);
  const sent = await attempt(() => post(context, input, request));
  const posted = sent.isOk ? sent.value : err(sent.error);
  if (!posted.isOk) {
    const failure: unknown = posted.error;
    return {
      responseStatus: null,
      error: failure instanceof Error ? failure.message : String(failure),
      cause: failure,
    };
  }
  const responseStatus = posted.value;
  const delivered = responseStatus >= 200 && responseStatus < 300;
  return { responseStatus, error: delivered ? null : `The endpoint answered ${responseStatus}.` };
}

/** The body and the signed headers of a delivery; only a service of the operator gets the trace context. */
function signedRequestOf(context: ApplicationContext, input: SignedPostInput): SignedRequest {
  const internal = input.chosenBy === "operator";
  const body = JSON.stringify(internal ? input.event : withoutTraceContext(input.event));
  const timestamp = Math.floor(Date.now() / 1000);
  const id = input.event.id;
  const signatures = input.secrets.map((secret) => signWebhook({ secret, id, timestamp, body }));
  const headers = {
    "content-type": "application/json",
    "webhook-id": id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": signatures.join(" "),
    ...(internal && context.trace !== undefined ? { traceparent: formatTraceparent(context.trace) } : {}),
  };
  return { headers, body };
}

/** Posts directly, or through the way out for a tenant's endpoint with `platform.wayOut`. */
async function post(
  context: ApplicationContext,
  input: SignedPostInput,
  request: SignedRequest,
): Promise<IResult<number, Error>> {
  const wayOutUrl = input.chosenBy === "tenant" ? usePlatformConfig().wayOut?.url : undefined;
  if (wayOutUrl !== undefined) {
    return postThroughWayOut(context, { wayOutUrl, tenantId: input.tenantId, url: input.url, ...request });
  }
  return postWebhook({
    url: input.url,
    ...request,
    allowedPrivateAddresses: usePlatformConfig().webhooks.allowedPrivateAddresses,
    configuredByOperator: input.chosenBy === "operator",
    timeoutMs: usePlatformConfig().durations.webhookTimeout,
  });
}
