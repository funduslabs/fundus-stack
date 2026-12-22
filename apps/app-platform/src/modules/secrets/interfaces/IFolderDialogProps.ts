import type { IOpenFolder } from "./IOpenFolder.ts";

/** Props of the dialogs of a folder. */
export interface IFolderDialogProps {
  /** The open folder. */
  readonly open: IOpenFolder;
  /** Whether the dialog is shown. */
  readonly isShown: boolean;
  /** Called when the dialog opens or closes. */
  readonly onOpenChange: (isShown: boolean) => void;
}
