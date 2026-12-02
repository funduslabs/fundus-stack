import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ProductAttemptResultInput } from "../interfaces/ProductAttemptResultInput.ts";
import { recordProductDeliveryAttempt } from "../repositories/recordProductDeliveryAttempt.ts";
import { retryDelayOf } from "./retryDelayOf.ts";

/**
 * Records an attempt of a delivery to a product in its tenant:
 * `succeeded`, or `failed` with the next attempt after the backoff, or
 * `dead` after `webhooks.maxAttempts`, which is logged as a warning for
 * the operator. A replica whose claim was taken over records and logs nothing.
 */
export async function recordProductAttemptResult(
  context: ApplicationContext,
  input: ProductAttemptResultInput,
): Promise<void> {
  const { delivery, claimToken, outcome } = input;
  const attempts = delivery.attempts + 1;
  const succeeded = outcome.error === null;
  const retry = !succeeded && attempts < context.config.webhooks.maxAttempts;
  const status = succeeded ? "succeeded" : retry ? "failed" : "dead";
  const recorded = await withTenantTransaction(context, {
    tenantId: delivery.tenantId,
    work: (transaction) =>
      recordProductDeliveryAttempt(transaction, {
        deliveryId: delivery.id,
        claimToken,
        status,
        responseStatus: outcome.responseStatus,
        error: outcome.error,
        nextAttemptAt: retry ? new Date(Date.now() + retryDelayOf(context, attempts)) : null,
      }),
  });
  if (recorded && status === "dead") {
    context.logger.warn("product webhook delivery is dead", {
      deliveryId: delivery.id,
      tenantId: delivery.tenantId,
      product: delivery.product,
      eventType: delivery.eventType,
      reason: outcome.error,
    });
  }
}
