import type { IFolderId } from "./IFolderId.ts";

/** Input of `deleteSecretFolder`. */
export interface IDeleteSecretFolderArgs extends IFolderId {
  /** The `If-Match` header as sent. */
  readonly ifMatch: string;
}
