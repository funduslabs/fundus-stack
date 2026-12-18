import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { internalError } from "../../../services/internalError.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeliveryIdInput } from "../interfaces/DeliveryIdInput.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { findWebhookDelivery } from "../repositories/findWebhookDelivery.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";

/**
 * Schedules the event of a kept delivery again as a new delivery
 * (`redeliveryOf`), due at once, with the same `webhook-id`, so receivers
 * that already handled it can ignore it. A disabled subscription is `409`
 * `subscription_disabled`; a missing delivery `404`. Needs
 * `platform.manage_webhooks` (`403`).
 *
 * @param context - The request.
 * @param input - The delivery to deliver again.
 * @returns The new delivery, or why it was refused.
 */
export async function redeliverWebhook(
  context: RequestContext,
  input: DeliveryIdInput,
): Promise<IResult<WebhookDelivery, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => scheduleRedelivery(context, transaction, input),
  });
}

/** Schedules the redelivery in the transaction, once the original and its active subscription are found. */
async function scheduleRedelivery(
  context: RequestContext,
  transaction: TenantTransaction,
  input: DeliveryIdInput,
): Promise<IResult<WebhookDelivery, RequestError>> {
  const original = await findWebhookDelivery(transaction, {
    deliveryId: input.deliveryId,
    createdAfter: deliveryRetentionStartOf(context),
  });
  if (original?.subscriptionId == null) return err(notFoundError("The webhook delivery"));
  const subscription = await lockWebhookSubscription(transaction, {
    subscriptionId: original.subscriptionId,
  });
  if (subscription?.status !== "active") {
    return err({ code: "subscription_disabled", detail: "The subscription of this delivery is disabled." });
  }
  const delivery = await insertWebhookDelivery(transaction, {
    id: createUuidV7(),
    subscriptionId: original.subscriptionId,
    event: original.event,
    redeliveryOf: original.id,
  });
  return delivery === undefined ? err(internalError("The redelivery was not inserted.")) : ok(delivery);
}
