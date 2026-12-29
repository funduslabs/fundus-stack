/** Props of `WebhookFailure`. */
export interface IWebhookFailureProps {
  /** The error of the read. */
  readonly error: Error;
  /** Reads again. */
  readonly onRetry: () => void;
}
