import type { IListRowsRequest } from "@fundusstack/server";
import type { UserFilters } from "./UserFilters.ts";

/**
 * One page of users to read: filters, order, cursor and size.
 */
export type UserListQuery = UserFilters & IListRowsRequest;
