/**
 * Columns of a subscription to set; absent ones stay.
 */
export interface IWebhookSubscriptionChanges {
  /** Endpoint URL. */
  readonly url?: string;
  /** Description, or null. */
  readonly description?: string | null;
  /** Event types and patterns. */
  readonly eventTypes?: readonly string[];
  /** `active` or `disabled`. */
  readonly status?: "active" | "disabled";
  /** Why it is disabled, or null. */
  readonly disabledReason?: "manual" | "consecutive_failures" | null;
  /** The encrypted current secret. */
  readonly secret?: string;
  /** The encrypted previous secret, or null. */
  readonly previousSecret?: string | null;
  /** Until when the previous secret signs, or null. */
  readonly previousSecretExpiresAt?: Date | null;
  /** Failed attempts in a row. */
  readonly consecutiveFailures?: number;
}
