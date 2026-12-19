import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";

/**
 * Whether a `filter[status]` value is a status of subscriptions; other
 * values match no subscription.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isSubscriptionStatus(status: string): status is IWebhookSubscription["status"] {
  return status === "active" || status === "disabled";
}
