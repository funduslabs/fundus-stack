import type { ListRowsRequest } from "@funduslabs/server";
import type { ServiceAccountFilters } from "./ServiceAccountFilters.ts";

/**
 * One page of service accounts to read: filters, order, cursor and size.
 */
export type ServiceAccountListQuery = ServiceAccountFilters & ListRowsRequest;
