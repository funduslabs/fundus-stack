import type { WebhookSubscriptionChanges } from "./WebhookSubscriptionChanges.ts";

/**
 * Changes to write to one subscription.
 */
export interface SubscriptionChangesInput {
  /** Id of the subscription. */
  readonly subscriptionId: string;
  /** The columns to set; `updated_at` is set too. */
  readonly changes: WebhookSubscriptionChanges;
}
