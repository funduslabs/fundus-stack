import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/** What `listSecretSourceRows` reads: text to search, sort order, cursor and page size. */
export interface ISecretSourceListQuery extends IListRowsRequest {
  /** Only sources whose name contains this text. */
  readonly search?: string;
}
