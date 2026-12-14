import type { WebhookSubscriptionChanges } from "./WebhookSubscriptionChanges.ts";

/**
 * What an update document changes on a subscription.
 */
export interface SubscriptionUpdatePlan {
  /** The columns to set. */
  readonly changes: WebhookSubscriptionChanges;
  /** Names of the changed attributes, for `platform.webhook_subscription.updated`. */
  readonly changed: readonly string[];
}
