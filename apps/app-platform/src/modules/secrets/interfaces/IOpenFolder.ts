import type { IFolderResource } from "./IFolderResource.ts";
import type { ISecretRight } from "./ISecretRight.ts";

/** The folder the browser shows. */
export interface IOpenFolder {
  /** Its path. */
  readonly path: string;
  /** Every folder the user may list. */
  readonly folders: readonly IFolderResource[];
  /**
   * The folder at the path or, for a level inside a secret source, the folder
   * the source backs; none for a folder that only leads to others the user may list.
   */
  readonly folder: IFolderResource | undefined;
  /** Inside a secret source, the path below the folder it backs; `/` for that folder. */
  readonly entryPath: string | undefined;
  /** The user's rights on the folder; none while they are read. */
  readonly rights: readonly ISecretRight[];
  /** The `ETag` of the folder. */
  readonly etag: string;
}
