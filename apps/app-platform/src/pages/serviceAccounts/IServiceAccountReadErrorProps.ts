/** Props of `ServiceAccountReadError`. */
export interface IServiceAccountReadErrorProps {
  /** Why the account could not be read. */
  readonly error: Error;
  /** Reads the account again. */
  readonly onRetry: () => void;
}
