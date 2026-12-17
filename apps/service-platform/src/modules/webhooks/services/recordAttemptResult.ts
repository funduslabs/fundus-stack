import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { AttemptResultInput } from "../interfaces/AttemptResultInput.ts";
import { countSubscriptionFailure } from "../repositories/countSubscriptionFailure.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { resetSubscriptionFailures } from "../repositories/resetSubscriptionFailures.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { retryDelayOf } from "./retryDelayOf.ts";

/** The actor of changes the delivery worker makes. */
const WORKER_ACTOR = { type: "system" } as const;

/**
 * Records an attempt in the delivery's tenant: `succeeded` (and the
 * subscription's failure count back to zero), or `failed` with the next
 * attempt after the backoff, or `dead` after `webhooks.maxAttempts`. A
 * failure counts against the subscription; at `webhooks.disableAfterFailures`
 * in a row it disables itself (`consecutive_failures`) and emits
 * `platform.webhook_subscription.disabled`.
 */
export async function recordAttemptResult(
  context: ApplicationContext,
  input: AttemptResultInput,
): Promise<void> {
  const { delivery, subscription: loaded } = input.target;
  const { claimToken, outcome } = input;
  const subscriptionId = loaded.id;
  await withTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: async (transaction) => {
      const subscription = await lockWebhookSubscription(transaction, { subscriptionId });
      if (outcome.error === null) {
        const recorded = await recordDeliveryAttempt(transaction, {
          deliveryId: delivery.id,
          claimToken,
          status: "succeeded",
          responseStatus: outcome.responseStatus,
          error: null,
          nextAttemptAt: null,
        });
        if (recorded && subscription !== undefined)
          await resetSubscriptionFailures(transaction, { subscriptionId });
        return;
      }
      const attempts = delivery.attempts + 1;
      const retry = attempts < context.config.webhooks.maxAttempts;
      const recorded = await recordDeliveryAttempt(transaction, {
        deliveryId: delivery.id,
        claimToken,
        status: retry ? "failed" : "dead",
        responseStatus: outcome.responseStatus,
        error: outcome.error,
        nextAttemptAt: retry ? new Date(Date.now() + retryDelayOf(context, attempts)) : null,
      });
      if (!recorded || subscription === undefined) return;
      const failures = await countSubscriptionFailure(transaction, { subscriptionId });
      if (subscription.status !== "active" || failures < context.config.webhooks.disableAfterFailures) return;
      await updateWebhookSubscriptionRow(transaction, {
        subscriptionId,
        changes: { status: "disabled", disabledReason: "consecutive_failures" },
      });
      await emitEvent(transaction, {
        type: "platform.webhook_subscription.disabled",
        actor: WORKER_ACTOR,
        data: { webhookSubscriptionId: subscriptionId, reason: "consecutive_failures" },
      });
    },
  });
}
