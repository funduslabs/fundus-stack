/** What the form that creates a webhook holds. */
export interface IWebhookDraft {
  /** The endpoint URL as typed. */
  readonly url: string;
  /** The optional description as typed. */
  readonly description: string;
  /** The event types as typed, one per line or separated by commas. */
  readonly eventTypesText: string;
}
