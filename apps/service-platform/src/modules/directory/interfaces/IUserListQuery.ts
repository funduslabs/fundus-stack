import type { IListRowsRequest } from "@fundusstack/server";
import type { IUserFilters } from "./IUserFilters.ts";

/**
 * One page of users to read: filters, order, cursor and size.
 */
export type IUserListQuery = IUserFilters & IListRowsRequest;
