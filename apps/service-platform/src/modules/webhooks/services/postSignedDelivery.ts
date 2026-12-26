import { attempt, err, type IResult } from "@fundusstack/platform-sdk/core";
import { postWebhook, signWebhook } from "@fundusstack/server-sdk/webhooks";
import { formatTraceparent } from "@fundusstack/server-sdk/http";
import { withoutTraceContext } from "../../../services/withoutTraceContext.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IAttemptOutcome } from "../interfaces/IAttemptOutcome.ts";
import type { IPostSignedDeliveryArgs } from "../interfaces/IPostSignedDeliveryArgs.ts";
import type { ISignedRequest } from "../interfaces/ISignedRequest.ts";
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
 * tenant's endpoint is called through the way out of the gateway
 * (`platform.wayOut`); the services of the operator are called directly.
 *
 * @param context - The application, in the span of the attempt.
 * @param input - The endpoint, the event and the secrets.
 * @returns How the attempt ended; a post that failed or threw is a failed attempt.
 */
export async function postSignedDelivery(
  context: IWorkContext,
  input: IPostSignedDeliveryArgs,
): Promise<IAttemptOutcome> {
  const request = signedRequestOf(context, input);
  const sent = await attempt(() => post(input, request));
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
  const isDelivered = responseStatus >= 200 && responseStatus < 300;
  return { responseStatus, error: isDelivered ? null : `The endpoint answered ${responseStatus}.` };
}

/** The body and the signed headers of a delivery; only a service of the operator gets the trace context. */
function signedRequestOf(context: IWorkContext, input: IPostSignedDeliveryArgs): ISignedRequest {
  const isInternal = input.chosenBy === "operator";
  const body = JSON.stringify(isInternal ? input.event : withoutTraceContext(input.event));
  const timestamp = Math.floor(Date.now() / 1000);
  const id = input.event.id;
  const signatures = input.secrets.map((secret) => signWebhook({ secret, id, timestamp, body }));
  const headers = {
    "content-type": "application/json",
    "webhook-id": id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": signatures.join(" "),
    ...(isInternal && context.trace !== undefined ? { traceparent: formatTraceparent(context.trace) } : {}),
  };
  return { headers, body };
}

/** Posts through the way out for a tenant's endpoint, directly for a service of the operator. */
async function post(
  input: IPostSignedDeliveryArgs,
  request: ISignedRequest,
): Promise<IResult<number, Error>> {
  if (input.chosenBy === "tenant") {
    const wayOutUrl = usePlatformConfig().wayOut.url;
    return postThroughWayOut({ wayOutUrl, tenantId: input.tenantId, url: input.url, ...request });
  }
  return postWebhook({ url: input.url, ...request, timeoutMs: usePlatformConfig().durations.webhookTimeout });
}
