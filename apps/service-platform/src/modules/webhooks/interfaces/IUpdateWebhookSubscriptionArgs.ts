import type { IWebhookSubscriptionsUpdateDocument } from "./IWebhookSubscriptionsUpdateDocument.ts";

/**
 * What `PATCH /webhook-subscriptions/{id}` asks for.
 */
export interface IUpdateWebhookSubscriptionArgs {
  /** Id of the subscription in the path. */
  readonly subscriptionId: string;
  /** The update document. */
  readonly document: IWebhookSubscriptionsUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
