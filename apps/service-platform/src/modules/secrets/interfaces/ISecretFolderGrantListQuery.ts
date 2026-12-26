import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/** What `listSecretFolderGrantRows` reads: the folders, sort order, cursor and page size. */
export interface ISecretFolderGrantListQuery extends IListRowsRequest {
  /** The rights given on the folders at these paths. */
  readonly paths: readonly string[];
}
