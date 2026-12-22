import type { IFolderDialog } from "./IFolderDialog.ts";
import type { IOpenFolder } from "./IOpenFolder.ts";

/** Props of `FolderDialogs`. */
export interface IFolderDialogsProps {
  /** The open folder. */
  readonly open: IOpenFolder;
  /** The dialog that is shown, if any. */
  readonly dialog: IFolderDialog | undefined;
  /** Called when it closes. */
  readonly onClose: () => void;
}
