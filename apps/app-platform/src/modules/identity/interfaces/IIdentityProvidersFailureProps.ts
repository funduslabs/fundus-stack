/** Props of `IdentityProvidersFailure`. */
export interface IIdentityProvidersFailureProps {
  /** Why the providers could not be read. */
  readonly error: Error;
  /** Reads them again. */
  readonly onRetry: () => void;
}
