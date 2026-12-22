/** Props of {@link PrincipalPickerError}. */
export interface IPrincipalPickerErrorProps {
  /** Why the candidates could not be read. */
  readonly error: string;
  /** Offers "Try again". */
  readonly onRetry: (() => void) | undefined;
}
