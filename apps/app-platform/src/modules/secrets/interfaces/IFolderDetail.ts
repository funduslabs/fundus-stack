import type { IFolderResource } from "./IFolderResource.ts";
import type { ISecretRight } from "./ISecretRight.ts";

/** A folder with what the user may do in it. */
export interface IFolderDetail {
  /** The folder. */
  readonly folder: IFolderResource;
  /** The rights of the user on it. */
  readonly rights: readonly ISecretRight[];
  /** The `ETag` a change of it needs. */
  readonly etag: string;
}
