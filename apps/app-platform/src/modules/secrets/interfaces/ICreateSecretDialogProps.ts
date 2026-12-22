import type { IFolderDialogProps } from "./IFolderDialogProps.ts";

/** Props of `CreateSecretDialog`. */
export interface ICreateSecretDialogProps extends IFolderDialogProps {
  /** Lets the user choose the folder, instead of the open one. */
  readonly isChoosingFolder: boolean;
}
