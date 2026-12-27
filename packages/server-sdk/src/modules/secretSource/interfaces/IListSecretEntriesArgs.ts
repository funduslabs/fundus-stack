/** Which page of entries `listSecretEntries` of a secret source client reads. */
export interface IListSecretEntriesArgs {
  /** The path whose entries are listed, `/` for the top level (`isSecretPath`). */
  readonly path: string;
  /** Entries per page, 1 to 200. Default: the source's, 50. */
  readonly size?: number;
  /** The cursor after which the page starts: `next` of the page before. */
  readonly after?: string;
}
