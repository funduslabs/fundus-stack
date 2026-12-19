import type { IWebhookSubscriptionChanges } from "./IWebhookSubscriptionChanges.ts";

/**
 * What an update document changes on a subscription.
 */
export interface ISubscriptionUpdatePlan {
  /** The columns to set. */
  readonly changes: IWebhookSubscriptionChanges;
  /** Names of the changed attributes, for `platform.webhook_subscription.updated`. */
  readonly changed: readonly string[];
}
