/** Props of `RegistryLoadFailed`. */
export interface IRegistryLoadFailedProps {
  /** What could not be read. */
  readonly title: string;
  /** Why. */
  readonly error: Error;
  /** Reads it again. */
  readonly onRetry: () => void;
}
