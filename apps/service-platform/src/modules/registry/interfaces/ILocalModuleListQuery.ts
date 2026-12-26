import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the local modules of a user to read: order, cursor and size.
 */
export interface ILocalModuleListQuery extends IListRowsRequest {
  /** The user the modules belong to. */
  readonly userId: string;
}
