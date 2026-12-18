import type { IListRowsRequest } from "@fundusstack/server";
import type { ServiceAccountFilters } from "./ServiceAccountFilters.ts";

/**
 * One page of service accounts to read: filters, order, cursor and size.
 */
export type ServiceAccountListQuery = ServiceAccountFilters & IListRowsRequest;
