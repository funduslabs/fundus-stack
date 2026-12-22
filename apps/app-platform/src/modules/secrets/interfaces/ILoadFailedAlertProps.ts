/** Props of `LoadFailedAlert`. */
export interface ILoadFailedAlertProps {
  /** Why the read failed. */
  readonly error: Error;
  /** Reads again. */
  readonly onRetry: () => void;
}
