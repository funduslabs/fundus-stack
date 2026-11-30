import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { RoleFilters } from "./RoleFilters.ts";

/**
 * One page of roles to read: filters, order, cursor and size.
 */
export type RoleListQuery = RoleFilters & ListRowsRequest;
