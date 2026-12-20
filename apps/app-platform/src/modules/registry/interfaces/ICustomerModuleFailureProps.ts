/** Props of `CustomerModuleFailure`. */
export interface ICustomerModuleFailureProps {
  /** Why the module could not be read. */
  readonly error: Error;
  /** Reads it again. */
  readonly onRetry: () => void;
}
