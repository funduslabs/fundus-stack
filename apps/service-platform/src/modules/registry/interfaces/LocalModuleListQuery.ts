import type { ListRowsRequest } from "@fundusstack/server";

/**
 * One page of the local modules of a user to read: order, cursor and size.
 */
export interface LocalModuleListQuery extends ListRowsRequest {
  /** The user the modules belong to. */
  readonly userId: string;
}
