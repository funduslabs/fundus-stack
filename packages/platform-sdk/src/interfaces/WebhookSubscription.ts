import type { components } from "../generated/v1.ts";

/** A webhook subscription of the organisation (`webhook-subscriptions`), never with its secret. */
export type WebhookSubscription = { readonly id: string } & Readonly<
  components["schemas"]["WebhookSubscriptionsAttributes"]
>;
