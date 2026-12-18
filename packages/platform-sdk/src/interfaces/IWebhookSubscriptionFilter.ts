/** `filter[…]` of `webhookSubscriptions.list`. */
export interface IWebhookSubscriptionFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
