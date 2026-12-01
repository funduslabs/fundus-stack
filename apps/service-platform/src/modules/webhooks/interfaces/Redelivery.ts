import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * How a redelivery ended inside its transaction: the new delivery, the
 * original is missing or not visible (`404`), or its subscription is
 * disabled (`409`); refusals are thrown after it.
 */
export type Redelivery =
  | { readonly kind: "done"; readonly delivery: WebhookDelivery }
  | { readonly kind: "not_found" }
  | { readonly kind: "subscription_disabled" };
