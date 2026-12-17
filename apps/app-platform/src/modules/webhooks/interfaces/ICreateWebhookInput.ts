/** What the form sends to create a webhook. */
export interface ICreateWebhookInput {
  /** The endpoint URL. */
  readonly url: string;
  /** The description; empty for none. */
  readonly description: string;
  /** The event types. */
  readonly eventTypes: readonly string[];
}
