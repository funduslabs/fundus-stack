import type { IListRowsRequest } from "@fundusstack/server";
import type { RoleFilters } from "./RoleFilters.ts";

/**
 * One page of roles to read: filters, order, cursor and size.
 */
export type RoleListQuery = RoleFilters & IListRowsRequest;
