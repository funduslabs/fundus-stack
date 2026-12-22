import type { IFolderDialog } from "./IFolderDialog.ts";
import type { IOpenFolder } from "./IOpenFolder.ts";

/** Props of `FolderMenu`. */
export interface IFolderMenuProps {
  /** The open folder. */
  readonly open: IOpenFolder;
  /** Called with the dialog the user asks for. */
  readonly onAsk: (dialog: IFolderDialog) => void;
}
