/** The attributes of a webhook that its form changed. */
export interface IWebhookChanges {
  /** The new endpoint URL. */
  readonly url?: string;
  /** The new description; empty to remove it. */
  readonly description?: string;
  /** All event types, when one was added or removed. */
  readonly eventTypes?: string[];
}
