import type { ISecretFolderGrant } from "./ISecretFolderGrant.ts";

/** A right in the list of a folder, given there or on a folder above. */
export interface IListedGrant extends ISecretFolderGrant {
  /** The path of the folder it is given on. */
  readonly folderPath: string;
}
