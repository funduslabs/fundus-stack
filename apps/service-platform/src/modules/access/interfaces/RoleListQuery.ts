import type { ListRowsRequest } from "@funduslabs/server";
import type { RoleFilters } from "./RoleFilters.ts";

/**
 * One page of roles to read: filters, order, cursor and size.
 */
export type RoleListQuery = RoleFilters & ListRowsRequest;
