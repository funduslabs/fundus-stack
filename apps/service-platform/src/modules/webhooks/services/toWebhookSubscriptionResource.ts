import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * Turns a subscription into its `webhook-subscriptions` resource; the
 * secret is never part of it.
 *
 * @param _context - The context of the request; unused, kept for the shape of resource mappers.
 * @param subscription - The stored subscription.
 * @returns The JSON:API resource of the subscription.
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
