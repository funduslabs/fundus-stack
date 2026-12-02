import type { EventTarget } from "../outbox/interfaces/EventTarget.ts";
import { postWebhook } from "../webhooks/postWebhook.ts";
import { signWebhook } from "../webhooks/signWebhook.ts";
import type { WebhookTargetInput } from "./interfaces/WebhookTargetInput.ts";

/** Default of `timeoutMs`: ten seconds. */
const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * The event target of a subscriber in `fundus.config.yaml` (ADR G-0011
 * §8.3): the event as JSON with the Standard Webhooks headers
 * (`webhook-id` = event id, `webhook-timestamp`, `webhook-signature`).
 * Any answer but `2xx` fails the delivery, which the outbox retries.
 */
export function webhookEventTarget(input: WebhookTargetInput): EventTarget {
  return async ({ event }) => {
    const body = JSON.stringify(event);
    const timestamp = Math.floor(Date.now() / 1000);
    const status = await postWebhook({
      url: input.url,
      headers: {
        "content-type": "application/json",
        "webhook-id": event.id,
        "webhook-timestamp": String(timestamp),
        "webhook-signature": signWebhook({ secret: input.secret, id: event.id, timestamp, body }),
      },
      body,
      allowedPrivateAddresses: input.allowedPrivateAddresses ?? [],
      configuredByOperator: input.configuredByOperator ?? false,
      timeoutMs: input.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    });
    if (status < 200 || status >= 300) throw new Error(`The endpoint answered ${status}.`);
  };
}
