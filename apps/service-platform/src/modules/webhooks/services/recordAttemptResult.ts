import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { WorkContext } from "../../../interfaces/WorkContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { AttemptResultInput } from "../interfaces/AttemptResultInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { countSubscriptionFailure } from "../repositories/countSubscriptionFailure.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { resetSubscriptionFailures } from "../repositories/resetSubscriptionFailures.ts";
import { updateWebhookSubscriptionRow } from "../repositories/updateWebhookSubscriptionRow.ts";
import { retryDelayOf } from "./retryDelayOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** The actor of changes the delivery worker makes. */
const WORKER_ACTOR = { type: "system" } as const;

/**
 * Records an attempt in the delivery's tenant: `succeeded` (and the
 * subscription's failure count back to zero), or `failed` with the next
 * attempt after the backoff, or `dead` after `webhooks.maxAttempts`. A
 * failure counts against the subscription; at `webhooks.disableAfterFailures`
 * in a row it disables itself (`consecutive_failures`) and emits
 * `platform.webhook_subscription.disabled`.
 *
 * @param context - The application, in the span of the attempt.
 * @param input - The delivery, its subscription, the claim and the outcome.
 * @returns Nothing, or why it could not be recorded.
 */
export async function recordAttemptResult(
  context: WorkContext,
  input: AttemptResultInput,
): Promise<IResult<void, IRequestError>> {
  return runTenantTransaction(context, {
    tenantId: input.target.delivery.tenantId,
    work: (transaction) => recordAttempt(transaction, input),
  });
}

/** Records the attempt in the transaction and counts or resets the failures of the locked subscription. */
async function recordAttempt(
  transaction: TenantTransaction,
  input: AttemptResultInput,
): Promise<IResult<void, IRequestError>> {
  const { delivery } = input.target;
  const { claimToken, outcome } = input;
  const subscriptionId = input.target.subscription.id;
  const subscription = await lockWebhookSubscription(transaction, { subscriptionId });
  const succeeded = outcome.error === null;
  const attempts = delivery.attempts + 1;
  const retry = !succeeded && attempts < usePlatformConfig().webhooks.maxAttempts;
  const recorded = await recordDeliveryAttempt(transaction, {
    deliveryId: delivery.id,
    claimToken,
    status: succeeded ? "succeeded" : retry ? "failed" : "dead",
    responseStatus: outcome.responseStatus,
    error: outcome.error,
    nextAttemptAt: retry ? new Date(Date.now() + retryDelayOf(attempts)) : null,
  });
  if (!recorded || subscription === undefined) return ok(undefined);
  if (succeeded) {
    await resetSubscriptionFailures(transaction, { subscriptionId });
    return ok(undefined);
  }
  return countFailure(transaction, subscription);
}

/** Counts a failure against the subscription and disables it at `webhooks.disableAfterFailures` in a row. */
async function countFailure(
  transaction: TenantTransaction,
  subscription: WebhookSubscription,
): Promise<IResult<void, IRequestError>> {
  const subscriptionId = subscription.id;
  const failures = await countSubscriptionFailure(transaction, { subscriptionId });
  if (subscription.status !== "active" || failures < usePlatformConfig().webhooks.disableAfterFailures) {
    return ok(undefined);
  }
  const disabled = await updateWebhookSubscriptionRow(transaction, {
    subscriptionId,
    changes: { status: "disabled", disabledReason: "consecutive_failures" },
  });
  if (!disabled.isOk) return disabled;
  await emitEvent(transaction, {
    type: "platform.webhook_subscription.disabled",
    actor: WORKER_ACTOR,
    data: { webhookSubscriptionId: subscriptionId, reason: "consecutive_failures" },
  });
  return ok(undefined);
}
