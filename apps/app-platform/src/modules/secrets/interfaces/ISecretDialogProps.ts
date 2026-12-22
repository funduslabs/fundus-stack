import type { ISecretDetail } from "./ISecretDetail.ts";

/** Props of the dialogs of a secret. */
export interface ISecretDialogProps {
  /** The secret. */
  readonly detail: ISecretDetail;
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
}
