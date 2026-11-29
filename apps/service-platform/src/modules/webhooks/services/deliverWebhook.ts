import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { TaskConsumer } from "../../../shared/outbox/index.ts";
import { findDeliveryTarget } from "../repositories/findDeliveryTarget.ts";
import { recordDeliveryAttempt } from "../repositories/recordDeliveryAttempt.ts";
import { attemptDelivery } from "./attemptDelivery.ts";

/**
 * Outbox task `webhooks.deliver`: makes one attempt of a delivery and
 * records it. A failed attempt throws, so the outbox tries again with
 * backoff until `outbox.maxAttempts`. A delivery that is done, or whose
 * subscription is disabled or gone, needs no attempt.
 */
export const deliverWebhook: TaskConsumer = async (context, task) => {
  const deliveryId = String(task.input["deliveryId"]);
  const target = await withTenantTransaction(context, {
    tenantId: task.tenantId,
    work: (transaction) => findDeliveryTarget(transaction, { deliveryId }),
  });
  if (target === undefined || target.delivery.status === "delivered") return;
  if (target.subscription.status !== "active") return;
  const outcome = await attemptDelivery(context, target);
  await withTenantTransaction(context, {
    tenantId: task.tenantId,
    work: (transaction) =>
      recordDeliveryAttempt(transaction, {
        deliveryId,
        status: outcome.error === null ? "delivered" : "failing",
        responseStatus: outcome.responseStatus,
        error: outcome.error,
      }),
  });
  if (outcome.error !== null) throw new Error(`Webhook delivery ${deliveryId} failed: ${outcome.error}`);
};
