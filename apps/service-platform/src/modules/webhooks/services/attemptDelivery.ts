import { decryptSecret } from "../../../shared/crypto/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { postWebhook } from "../clients/postWebhook.ts";
import type { AttemptOutcome } from "../interfaces/AttemptOutcome.ts";
import type { DeliveryTarget } from "../interfaces/DeliveryTarget.ts";
import { signWebhook } from "./signWebhook.ts";

/**
 * Posts the event of a delivery to its subscription with the Standard
 * Webhooks headers (`webhook-id` = event id, `webhook-timestamp`,
 * `webhook-signature`) and tells how it went.
 */
export async function attemptDelivery(
  context: ApplicationContext,
  target: DeliveryTarget,
): Promise<AttemptOutcome> {
  const { delivery, subscription } = target;
  const body = JSON.stringify(delivery.event);
  const timestamp = Math.floor(Date.now() / 1000);
  const secret = decryptSecret({ key: context.config.webhooks.encryptionKey, value: subscription.secret });
  try {
    const responseStatus = await postWebhook(context, {
      url: subscription.url,
      headers: {
        "content-type": "application/json",
        "webhook-id": delivery.eventId,
        "webhook-timestamp": String(timestamp),
        "webhook-signature": signWebhook({ secret, id: delivery.eventId, timestamp, body }),
      },
      body,
    });
    const delivered = responseStatus >= 200 && responseStatus < 300;
    return { responseStatus, error: delivered ? null : `The endpoint answered ${responseStatus}.` };
  } catch (error) {
    return { responseStatus: null, error: error instanceof Error ? error.message : String(error) };
  }
}
