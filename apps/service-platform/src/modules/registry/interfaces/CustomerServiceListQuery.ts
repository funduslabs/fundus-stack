import type { IListRowsRequest } from "@fundusstack/server";
import type { CustomerServiceFilters } from "./CustomerServiceFilters.ts";

/**
 * One page of customer services to read: filters, order, cursor and size.
 */
export type CustomerServiceListQuery = CustomerServiceFilters & IListRowsRequest;
