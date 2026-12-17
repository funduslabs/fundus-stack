/** Props of `CreateServiceAccountDialog`. */
export interface ICreateServiceAccountDialogProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog; closes it once the account is created. */
  readonly onOpenChange: (open: boolean) => void;
  /** Where focus goes when the dialog closes. */
  readonly onCloseAutoFocus?: ((event: Event) => void) | undefined;
}
