import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { AttemptResultInput } from "../interfaces/AttemptResultInput.ts";
import { countSubscriptionFailure } from "../repositories/countSubscriptionFailure.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { resetSubscriptionFailures } from "../repositories/resetSubscriptionFailures.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { retryDelayOf } from "./retryDelayOf.ts";

/** The actor of changes the delivery worker makes. */
const WORKER_ACTOR = { type: "system", id: "webhook-delivery-worker" } as const;

/**
 * Records an attempt in the delivery's tenant: `succeeded` (and the
 * subscription's failure count back to zero), or `failed` with the next
 * attempt after the backoff, or `dead` after `webhooks.maxAttempts`. A
 * failure counts against the subscription; at `webhooks.disableAfterFailures`
 * in a row it disables itself (`consecutive_failures`) and emits
 * `webhook_subscription.disabled`.
 */
export async function recordAttemptResult(
  context: ApplicationContext,
  input: AttemptResultInput,
): Promise<void> {
  const { delivery } = input.target;
  const { outcome } = input;
  const subscriptionId = delivery.subscriptionId;
  await withTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: async (transaction) => {
      const subscription = await lockWebhookSubscription(transaction, { subscriptionId });
      if (outcome.error === null) {
        await recordDeliveryAttempt(transaction, {
          deliveryId: delivery.id,
          status: "succeeded",
          responseStatus: outcome.responseStatus,
          error: null,
          nextAttemptAt: null,
        });
        if (subscription !== undefined) await resetSubscriptionFailures(transaction, { subscriptionId });
        return;
      }
      const attempts = delivery.attempts + 1;
      const retry = attempts < context.config.webhooks.maxAttempts;
      await recordDeliveryAttempt(transaction, {
        deliveryId: delivery.id,
        status: retry ? "failed" : "dead",
        responseStatus: outcome.responseStatus,
        error: outcome.error,
        nextAttemptAt: retry ? new Date(Date.now() + retryDelayOf(context, attempts)) : null,
      });
      if (subscription === undefined) return;
      const failures = await countSubscriptionFailure(transaction, { subscriptionId });
      if (subscription.status !== "active" || failures < context.config.webhooks.disableAfterFailures) return;
      await updateWebhookSubscriptionRow(transaction, {
        subscriptionId,
        changes: { status: "disabled", disabledReason: "consecutive_failures" },
      });
      await emitEvent(transaction, {
        type: "webhook_subscription.disabled",
        actor: WORKER_ACTOR,
        data: { webhookSubscriptionId: subscriptionId, reason: "consecutive_failures" },
      });
    },
  });
}
