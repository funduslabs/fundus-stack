import type { IJsonApiResource } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * Turns a subscription into its `webhook-subscriptions` resource; the
 * secret is never part of it.
 */
export function toWebhookSubscriptionResource(
  _context: IRequestContext,
  subscription: IWebhookSubscription,
): IJsonApiResource {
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
    links: { self: `/api/platform/v1/webhook-subscriptions/${subscription.id}` },
  };
}
