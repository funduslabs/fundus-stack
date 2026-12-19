import type { IListRowsRequest } from "@fundusstack/server";
import type { IApplicationFilters } from "./IApplicationFilters.ts";

/**
 * One page of applications to read: filters, order, cursor and size.
 */
export type IApplicationListQuery = IApplicationFilters & IListRowsRequest;
