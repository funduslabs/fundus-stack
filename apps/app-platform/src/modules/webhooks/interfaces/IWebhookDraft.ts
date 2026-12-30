/** What the form of a webhook holds. */
export interface IWebhookDraft {
  /** The endpoint URL as typed. */
  readonly url: string;
  /** The optional description as typed. */
  readonly description: string;
  /** The chosen event types and groups such as `gateway.*`. */
  readonly eventTypes: readonly string[];
}
