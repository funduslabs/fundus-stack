/** Props of `CustomerServiceFailure`. */
export interface ICustomerServiceFailureProps {
  /** Why the service could not be read. */
  readonly error: Error;
  /** Reads it again. */
  readonly onRetry: () => void;
}
