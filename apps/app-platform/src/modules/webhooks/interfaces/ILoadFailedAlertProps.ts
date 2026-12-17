/** Props of `LoadFailedAlert`. */
export interface ILoadFailedAlertProps {
  /** What could not be read. */
  readonly title: string;
  /** The error of the read. */
  readonly error: Error;
  /** Reads again. */
  readonly onRetry: () => void;
}
