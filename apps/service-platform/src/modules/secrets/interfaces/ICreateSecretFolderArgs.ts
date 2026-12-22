import type { IFolderId } from "./IFolderId.ts";

/** Input of `createSecretFolder`: the folder it goes into, and its name. */
export interface ICreateSecretFolderArgs extends IFolderId {
  /** The name, one segment of the path. */
  readonly name: string;
}
