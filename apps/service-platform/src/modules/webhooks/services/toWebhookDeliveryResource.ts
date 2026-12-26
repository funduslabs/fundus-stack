import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";

/**
 * Turns a delivery into its `webhook-deliveries` resource, linked to its
 * subscription and to the delivery it repeats. The event itself and the
 * error text are not shown.
 *
 * @param _context - The context of the request; unused, kept for the shape of resource mappers.
 * @param delivery - The stored delivery.
 * @returns The JSON:API resource of the delivery.
 */
export function toWebhookDeliveryResource(
  _context: IRequestContext,
  delivery: IWebhookDelivery,
): IJsonApiResource {
  return {
    type: "webhook-deliveries",
    id: delivery.id,
    attributes: {
      eventId: delivery.eventId,
      eventType: delivery.eventType,
      status: delivery.status,
      attempts: delivery.attempts,
      responseStatus: delivery.responseStatus,
      lastAttemptAt: delivery.lastAttemptAt?.toISOString() ?? null,
      nextAttemptAt: delivery.nextAttemptAt?.toISOString() ?? null,
      createdAt: delivery.createdAt.toISOString(),
    },
    relationships: {
      subscription: {
        data:
          delivery.subscriptionId === null
            ? null
            : { type: "webhook-subscriptions", id: delivery.subscriptionId },
      },
      redeliveryOf: {
        data:
          delivery.redeliveryOf === null ? null : { type: "webhook-deliveries", id: delivery.redeliveryOf },
      },
    },
    links: { self: `/api/platform/v1/webhook-deliveries/${delivery.id}` },
  };
}
