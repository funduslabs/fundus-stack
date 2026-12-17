import { postWebhook, signWebhook } from "@fundusstack/events-server";
import { formatTraceparent } from "@fundusstack/server";
import { withoutTraceContext } from "../../../shared/outbox/withoutTraceContext.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { AttemptOutcome } from "../interfaces/AttemptOutcome.ts";
import type { SignedPostInput } from "../interfaces/SignedPostInput.ts";
import { postThroughWayOut } from "./postThroughWayOut.ts";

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
 */
export async function postSignedDelivery(
  context: ApplicationContext,
  input: SignedPostInput,
): Promise<AttemptOutcome> {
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
  const wayOutUrl = input.chosenBy === "tenant" ? context.config.wayOut?.url : undefined;
  try {
    const posted =
      wayOutUrl === undefined
        ? await postWebhook({
            url: input.url,
            headers,
            body,
            allowedPrivateAddresses: context.config.webhooks.allowedPrivateAddresses,
            configuredByOperator: input.chosenBy === "operator",
            timeoutMs: context.config.durations.webhookTimeout,
          })
        : await postThroughWayOut(context, {
            wayOutUrl,
            tenantId: input.tenantId,
            url: input.url,
            headers,
            body,
          });
    // A bridge until service-platform handles results (FUN-268): the catch below records the failure.
    if (!posted.isOk) throw posted.error;
    const responseStatus = posted.value;
    const delivered = responseStatus >= 200 && responseStatus < 300;
    return { responseStatus, error: delivered ? null : `The endpoint answered ${responseStatus}.` };
  } catch (error) {
    return {
      responseStatus: null,
      error: error instanceof Error ? error.message : String(error),
      cause: error,
    };
  }
}
