/** Props of `RenewedCodesDialog`. */
export interface IRenewedCodesDialogProps {
  /** The new recovery codes; the dialog is shown while there are some. */
  readonly codes: readonly string[] | undefined;
  /** Called when the user closes the dialog. */
  readonly onClose: () => void;
}
