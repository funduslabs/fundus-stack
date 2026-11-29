import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";

/**
 * Turns a subscription into its `webhook-subscriptions` resource; the
 * secret is never part of it.
 */
export function toWebhookSubscriptionResource(
  _context: RequestContext,
  subscription: WebhookSubscription,
): JsonApiResource {
  return {
    type: "webhook-subscriptions",
    id: subscription.id,
    attributes: {
      url: subscription.url,
      ...(subscription.description === null ? {} : { description: subscription.description }),
      eventTypes: subscription.eventTypes,
      status: subscription.status,
      disabledReason: subscription.disabledReason,
      createdAt: subscription.createdAt.toISOString(),
      updatedAt: subscription.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/webhook/subscriptions/${subscription.id}` },
  };
}
