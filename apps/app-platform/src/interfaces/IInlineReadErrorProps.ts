/** Props of `InlineReadError`. */
export interface IInlineReadErrorProps {
  /** Why the part could not be read. */
  readonly error: Error;
  /** Reads the part again. */
  readonly onRetry: () => void;
}
