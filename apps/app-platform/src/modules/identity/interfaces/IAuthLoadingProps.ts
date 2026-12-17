/** Props of `AuthLoading`. */
export interface IAuthLoadingProps {
  /** What is loading, as the title and the spinner's label. */
  readonly label: string;
  /** Why it could not be loaded; shown in place of the spinner. */
  readonly error?: string;
}
