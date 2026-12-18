import type { IListRowsRequest } from "@fundusstack/server";
import type { CustomerModuleFilters } from "./CustomerModuleFilters.ts";

/**
 * One page of customer modules to read: filters, order, cursor and size.
 */
export type CustomerModuleListQuery = CustomerModuleFilters & IListRowsRequest;
