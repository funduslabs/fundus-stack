import type { IWebhookSubscriptionChanges } from "./IWebhookSubscriptionChanges.ts";

/**
 * Changes to write to one subscription.
 */
export interface IUpdateWebhookSubscriptionRowArgs {
  /** Id of the subscription. */
  readonly subscriptionId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: IWebhookSubscriptionChanges;
}
