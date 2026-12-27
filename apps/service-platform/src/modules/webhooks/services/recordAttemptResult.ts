import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRecordAttemptResultArgs } from "../interfaces/IRecordAttemptResultArgs.ts";
import type { IDeliveryAttemptRecord } from "../interfaces/IDeliveryAttemptRecord.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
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
 * `platform.webhook_subscription.disabled`. A delivery that is `dead` is
 * logged as an error, without its subscription's URL or the receiver's
 * answer (policy § 10.4 (3)).
 *
 * @param context - The application, in the span of the attempt.
 * @param input - The delivery, its subscription, the claim and the outcome.
 * @returns Nothing, or why it could not be recorded.
 */
export async function recordAttemptResult(
  context: IWorkContext,
  input: IRecordAttemptResultArgs,
): Promise<IResult<void, IRequestError>> {
  const { delivery } = input.target;
  const recorded = await runTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: (transaction) => recordAttempt(transaction, input),
  });
  if (!recorded.isOk) return recorded;
  if (recorded.value === "dead") {
    context.logger.error("tenant webhook delivery is dead", {
      deliveryId: delivery.id,
      tenantId: delivery.tenantId,
      eventType: delivery.eventType,
      responseStatus: input.outcome.responseStatus,
      ...(input.outcome.cause === undefined ? {} : { error: input.outcome.cause }),
    });
  }
  return ok(undefined);
}

/**
 * Records the attempt in the transaction and counts or resets the failures
 * of the locked subscription; tells the status it recorded, none when the
 * claim was taken over.
 */
async function recordAttempt(
  transaction: ITenantTransaction,
  input: IRecordAttemptResultArgs,
): Promise<IResult<IDeliveryAttemptRecord["status"] | undefined, IRequestError>> {
  const { delivery } = input.target;
  const { claimToken, outcome } = input;
  const subscriptionId = input.target.subscription.id;
  const subscription = await lockWebhookSubscription(transaction, { subscriptionId });
  const hasSucceeded = outcome.error === null;
  const attempts = delivery.attempts + 1;
  const shouldRetry = !hasSucceeded && attempts < usePlatformConfig().webhooks.maxAttempts;
  const status = hasSucceeded ? "succeeded" : shouldRetry ? "failed" : "dead";
  const isRecorded = await recordDeliveryAttempt(transaction, {
    deliveryId: delivery.id,
    claimToken,
    status,
    responseStatus: outcome.responseStatus,
    error: outcome.error,
    nextAttemptAt: shouldRetry ? new Date(Date.now() + retryDelayOf(attempts)) : null,
  });
  if (!isRecorded) return ok(undefined);
  if (subscription === undefined) return ok(status);
  if (hasSucceeded) {
    await resetSubscriptionFailures(transaction, { subscriptionId });
    return ok(status);
  }
  const counted = await countFailure(transaction, subscription);
  return counted.isOk ? ok(status) : counted;
}

/** Counts a failure against the subscription and disables it at `webhooks.disableAfterFailures` in a row. */
async function countFailure(
  transaction: ITenantTransaction,
  subscription: IWebhookSubscription,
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
