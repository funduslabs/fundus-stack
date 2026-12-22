/** Props of `CreateSourceDialog`. */
export interface ICreateSourceDialogProps {
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
}
