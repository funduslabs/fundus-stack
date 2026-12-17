/** Errors of the webhook form by field, as the form or the platform points at them. */
export interface IWebhookFieldErrors {
  /** Why the endpoint URL is refused. */
  readonly url?: string;
  /** Why the event types are refused. */
  readonly eventTypes?: string;
}
