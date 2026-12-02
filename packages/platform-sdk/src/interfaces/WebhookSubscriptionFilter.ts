/** `filter[…]` of `webhookSubscriptions.list`. */
export interface WebhookSubscriptionFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
