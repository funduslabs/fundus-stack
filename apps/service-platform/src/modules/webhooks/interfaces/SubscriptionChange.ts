import type { WebhookSubscription } from "./WebhookSubscription.ts";

/**
 * How a change of a subscription ended inside its transaction: done, or
 * the subscription is missing or not visible (`404`, thrown after it).
 */
export type SubscriptionChange =
  | { readonly kind: "done"; readonly subscription: WebhookSubscription }
  | { readonly kind: "not_found" };
