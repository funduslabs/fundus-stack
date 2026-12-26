import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ICustomerModuleFilters } from "./ICustomerModuleFilters.ts";

/**
 * One page of customer modules to read: filters, order, cursor and size.
 */
export type ICustomerModuleListQuery = ICustomerModuleFilters & IListRowsRequest;
