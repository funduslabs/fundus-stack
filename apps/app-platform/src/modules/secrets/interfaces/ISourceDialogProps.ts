import type { ISourceDetail } from "./ISourceDetail.ts";

/** Props of the dialogs of a secret source. */
export interface ISourceDialogProps {
  /** The source. */
  readonly detail: ISourceDetail;
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
}
