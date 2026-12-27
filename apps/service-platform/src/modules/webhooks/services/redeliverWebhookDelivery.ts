import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { internalError } from "../../../services/internalError.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeliveryId } from "../interfaces/IDeliveryId.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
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
export async function redeliverWebhookDelivery(
  context: IRequestContext,
  input: IDeliveryId,
): Promise<IResult<IWebhookDelivery, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_webhooks" });
  if (!permitted.isOk) return permitted;
  return runFeatureTransaction(context, {
    tenantId: tenant.value.id,
    feature: "add_webhooks",
    work: (transaction) => scheduleRedelivery(transaction, input),
  });
}

/** Schedules the redelivery in the transaction, once the original and its active subscription are found. */
async function scheduleRedelivery(
  transaction: ITenantTransaction,
  input: IDeliveryId,
): Promise<IResult<IWebhookDelivery, IRequestError>> {
  const original = await findWebhookDelivery(transaction, {
    deliveryId: input.deliveryId,
    createdAfter: deliveryRetentionStartOf(),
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
