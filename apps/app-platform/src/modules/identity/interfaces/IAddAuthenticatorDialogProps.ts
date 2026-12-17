/** Props of `AddAuthenticatorDialog`. */
export interface IAddAuthenticatorDialogProps {
  /** The dialog is shown. */
  readonly open: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (open: boolean) => void;
}
