import type { ISecretResource } from "./ISecretResource.ts";
import type { ISecretRight } from "./ISecretRight.ts";

/** A secret with what the user may do with it, never its value. */
export interface ISecretDetail {
  /** The secret. */
  readonly secret: ISecretResource;
  /** The path of its folder. */
  readonly path: string;
  /** Its name. */
  readonly name: string;
  /** The reference that names it. */
  readonly reference: string;
  /** The folder it is in or, for a secret of a source, the folder the source backs. */
  readonly folderId: string;
  /** For a secret of a source, the path below the folder the source backs; none for the internal store. */
  readonly entryPath: string | undefined;
  /** The rights of the user on it. */
  readonly rights: readonly ISecretRight[];
  /** The `ETag` a change needs; empty for a secret of a source, which is read-only. */
  readonly etag: string;
}
