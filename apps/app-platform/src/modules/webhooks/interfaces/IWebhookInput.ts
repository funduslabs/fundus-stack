/** What the form of a webhook sends. */
export interface IWebhookInput {
  /** The endpoint URL. */
  readonly url: string;
  /** The description; empty for none. */
  readonly description: string;
  /** The event types. */
  readonly eventTypes: readonly string[];
}
