/** Props of `CertificateAuthorityDialog`. */
export interface ICertificateAuthorityDialogProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Called to open or close it. */
  readonly onOpenChange: (open: boolean) => void;
}
