/**
 * What `DELETE /webhook-subscriptions/{id}` asks for.
 */
export interface DeleteWebhookSubscriptionInput {
  /** Id of the subscription in the path. */
  readonly subscriptionId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
