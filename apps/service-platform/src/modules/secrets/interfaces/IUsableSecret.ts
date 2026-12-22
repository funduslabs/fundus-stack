/** A secret somebody may bind: of the internal store, or of a source. */
export interface IUsableSecret {
  /** The tenant. */
  readonly tenantId: string;
  /** The folder it is in, or the one its source backs. */
  readonly folderId: string;
  /** The secret of the internal store; `null` for one of a source. */
  readonly secretId: string | null;
  /** The path below the folder its source backs; `null` for the internal store. */
  readonly entryPath: string | null;
  /** Its name in the source; `null` for the internal store. */
  readonly entryName: string | null;
}
