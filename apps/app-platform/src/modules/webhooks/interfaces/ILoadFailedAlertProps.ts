import type { ReactNode } from "react";
/** Props of `LoadFailedAlert`. */
export interface ILoadFailedAlertProps {
  /** What could not be read. */
  readonly title: ReactNode;
  /** The error of the read. */
  readonly error: Error;
  /** Reads again. */
  readonly onRetry: () => void;
}
