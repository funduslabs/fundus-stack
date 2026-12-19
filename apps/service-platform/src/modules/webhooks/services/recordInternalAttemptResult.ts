import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IRecordInternalAttemptResultArgs } from "../interfaces/IRecordInternalAttemptResultArgs.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { retryDelayOf } from "./retryDelayOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Records an attempt of a delivery to an internal subscriber in its tenant:
 * `succeeded`, or `failed` with the next attempt after the backoff, or
 * `dead` after `webhooks.maxAttempts`, which is logged as an error for
 * the operator. A replica whose claim was taken over records and logs nothing.
 *
 * @param context - The context of the worker's round, used for the transaction and logging.
 * @param input - The claimed delivery, the token of the claim and the outcome of the attempt.
 */
export async function recordInternalAttemptResult(
  context: IWorkContext,
  input: IRecordInternalAttemptResultArgs,
): Promise<void> {
  const { delivery, claimToken, outcome } = input;
  const attempts = delivery.attempts + 1;
  const hasSucceeded = outcome.error === null;
  const shouldRetry = !hasSucceeded && attempts < usePlatformConfig().webhooks.maxAttempts;
  const status = hasSucceeded ? "succeeded" : shouldRetry ? "failed" : "dead";
  const isRecorded = await withTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: (transaction) =>
      recordDeliveryAttempt(transaction, {
        deliveryId: delivery.id,
        claimToken,
        status,
        responseStatus: outcome.responseStatus,
        error: outcome.error,
        nextAttemptAt: shouldRetry ? new Date(Date.now() + retryDelayOf(attempts)) : null,
      }),
  });
  if (isRecorded && status === "dead") {
    context.logger.error("internal subscriber webhook delivery is dead", {
      deliveryId: delivery.id,
      tenantId: delivery.tenantId,
      eventType: delivery.eventType,
      responseStatus: outcome.responseStatus,
      error: outcome.cause,
    });
  }
}
