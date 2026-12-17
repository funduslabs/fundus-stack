/** Props of `WebhookFailure`. */
export interface IWebhookFailureProps {
  /** The id of the subscription that could not be read. */
  readonly subscriptionId: string;
  /** The error of the read. */
  readonly error: Error;
  /** Reads again. */
  readonly onRetry: () => void;
}
