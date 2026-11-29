/**
 * A webhook subscription to create.
 */
export interface NewWebhookSubscription {
  /** Id, `whs_…`. */
  readonly id: string;
  /** Endpoint URL. */
  readonly url: string;
  /** Description, or null. */
  readonly description: string | null;
  /** Event types and patterns. */
  readonly eventTypes: readonly string[];
  /** `active` or `disabled`. */
  readonly status: "active" | "disabled";
  /** Why it is disabled; `manual` when created disabled. */
  readonly disabledReason: "manual" | null;
  /** The encrypted signing secret. */
  readonly secret: string;
}
