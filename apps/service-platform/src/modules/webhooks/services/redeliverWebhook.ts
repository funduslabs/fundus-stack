import { toHttpError } from "@fundusstack/server";
import { createUuidV7, FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeliveryIdInput } from "../interfaces/DeliveryIdInput.ts";
import type { Redelivery } from "../interfaces/Redelivery.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { findWebhookDelivery } from "../repositories/findWebhookDelivery.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Schedules the event of a kept delivery again as a new delivery
 * (`redeliveryOf`), due at once, with the same `webhook-id`, so receivers
 * that already handled it can ignore it. A disabled subscription is `409`
 * `subscription_disabled`; a missing delivery `404`. Needs
 * `platform.manage_webhooks` (`403`).
 */
export async function redeliverWebhook(
  context: RequestContext,
  input: DeliveryIdInput,
): Promise<WebhookDelivery> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
  const redelivery = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<Redelivery> => {
      const original = await findWebhookDelivery(transaction, {
        deliveryId: input.deliveryId,
        createdAfter: deliveryRetentionStartOf(context),
      });
      if (original?.subscriptionId == null) return { kind: "not_found" };
      const subscription = await lockWebhookSubscription(transaction, {
        subscriptionId: original.subscriptionId,
      });
      if (subscription?.status !== "active") return { kind: "subscription_disabled" };
      const delivery = await insertWebhookDelivery(transaction, {
        id: createUuidV7(),
        subscriptionId: original.subscriptionId,
        event: original.event,
        redeliveryOf: original.id,
      });
      if (delivery === undefined) throw new Error("The redelivery was not inserted.");
      return { kind: "done", delivery };
    },
  });
  if (redelivery.kind === "not_found") throw toHttpError(notFoundError("The webhook delivery"));
  if (redelivery.kind === "subscription_disabled") {
    throw new FundusError("subscription_disabled", "The subscription of this delivery is disabled.", {
      status: 409,
    });
  }
  return redelivery.delivery;
}
