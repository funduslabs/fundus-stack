import type { IOpenFolder } from "./IOpenFolder.ts";

/** Props of `CreateFolderForm`. */
export interface ICreateFolderFormProps {
  /** The folder the new one is created in. */
  readonly open: IOpenFolder;
  /** Closes the dialog. */
  readonly onDone: () => void;
}
