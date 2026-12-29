import type { ReactNode } from "react";
/** Props of `RegistryLoadFailed`. */
export interface IRegistryLoadFailedProps {
  /** What could not be read. */
  readonly title: ReactNode;
  /** Why. */
  readonly error: Error;
  /** Reads it again. */
  readonly onRetry: () => void;
}
