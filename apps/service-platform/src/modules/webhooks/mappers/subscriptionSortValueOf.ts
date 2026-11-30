import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";

/**
 * The cursor value of a subscription for a sort field.
 */
export function subscriptionSortValueOf(subscription: WebhookSubscription, field: string): string {
  return field === "createdAt" ? subscription.createdAt.toISOString() : subscription.id;
}
