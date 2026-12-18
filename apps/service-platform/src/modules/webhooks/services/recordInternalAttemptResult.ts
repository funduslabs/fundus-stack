import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { InternalAttemptResultInput } from "../interfaces/InternalAttemptResultInput.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { retryDelayOf } from "./retryDelayOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Records an attempt of a delivery to an internal subscriber in its tenant:
 * `succeeded`, or `failed` with the next attempt after the backoff, or
 * `dead` after `webhooks.maxAttempts`, which is logged as an error for
 * the operator. A replica whose claim was taken over records and logs nothing.
 */
export async function recordInternalAttemptResult(
  context: ApplicationContext,
  input: InternalAttemptResultInput,
): Promise<void> {
  const { delivery, claimToken, outcome } = input;
  const attempts = delivery.attempts + 1;
  const succeeded = outcome.error === null;
  const retry = !succeeded && attempts < usePlatformConfig().webhooks.maxAttempts;
  const status = succeeded ? "succeeded" : retry ? "failed" : "dead";
  const recorded = await withTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: (transaction) =>
      recordDeliveryAttempt(transaction, {
        deliveryId: delivery.id,
        claimToken,
        status,
        responseStatus: outcome.responseStatus,
        error: outcome.error,
        nextAttemptAt: retry ? new Date(Date.now() + retryDelayOf(context, attempts)) : null,
      }),
  });
  if (recorded && status === "dead") {
    context.logger.error("internal subscriber webhook delivery is dead", {
      deliveryId: delivery.id,
      tenantId: delivery.tenantId,
      subscriber: delivery.subscriber,
      eventType: delivery.eventType,
      responseStatus: outcome.responseStatus,
      error: outcome.cause,
    });
  }
}
