/** `filter[…]` of `webhookSubscriptions.list`. */
export interface IWebhookSubscriptionFilter {
  /** Subscriptions in any of these states. */
  readonly status?: readonly ("active" | "disabled")[];
}
