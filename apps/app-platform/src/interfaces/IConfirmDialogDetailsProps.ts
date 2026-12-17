/** Props of `ConfirmDialogDetails`. */
export interface IConfirmDialogDetailsProps {
  /** The id the dialog names in `aria-describedby`. */
  readonly id: string;
  /** Facts that identify what is changed. */
  readonly details: readonly string[];
}
