import type { IListRowsRequest } from "@fundusstack/server";
import type { ApplicationFilters } from "./ApplicationFilters.ts";

/**
 * One page of applications to read: filters, order, cursor and size.
 */
export type ApplicationListQuery = ApplicationFilters & IListRowsRequest;
