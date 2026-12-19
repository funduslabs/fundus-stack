import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * The cursor value of a subscription for a sort field.
 *
 * @param subscription - The subscription at the edge of the page.
 * @param field - The sort field; `createdAt`, else the id is used.
 * @returns The creation time as ISO 8601 for `createdAt`, else the id.
 */
export function subscriptionSortValueOf(subscription: IWebhookSubscription, field: string): string {
  return field === "createdAt" ? subscription.createdAt.toISOString() : subscription.id;
}
