import type { IFolderId } from "./IFolderId.ts";
import type { ISecretPermission } from "./ISecretPermission.ts";

/** Input of `readPermittedFolder`. */
export interface IReadPermittedFolderArgs extends IFolderId {
  /** The permission the caller needs on it. */
  readonly permission: ISecretPermission;
}
