import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IRoleFilters } from "./IRoleFilters.ts";

/**
 * One page of roles to read: filters, order, cursor and size.
 */
export type IRoleListQuery = IRoleFilters & IListRowsRequest;
