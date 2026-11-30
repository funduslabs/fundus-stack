import type { WebhookSubscriptionsUpdateDocument } from "../../../generated/interfaces/WebhookSubscriptionsUpdateDocument.ts";

/**
 * What `PATCH /webhook/subscriptions/{id}` asks for.
 */
export interface UpdateWebhookSubscriptionInput {
  /** Id of the subscription in the path. */
  readonly subscriptionId: string;
  /** The update document. */
  readonly document: WebhookSubscriptionsUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
