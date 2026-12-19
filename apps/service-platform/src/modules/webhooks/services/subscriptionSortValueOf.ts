import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * The cursor value of a subscription for a sort field.
 */
export function subscriptionSortValueOf(subscription: IWebhookSubscription, field: string): string {
  return field === "createdAt" ? subscription.createdAt.toISOString() : subscription.id;
}
