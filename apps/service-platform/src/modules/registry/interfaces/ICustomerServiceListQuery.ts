import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ICustomerServiceFilters } from "./ICustomerServiceFilters.ts";

/**
 * One page of customer services to read: filters, order, cursor and size.
 */
export type ICustomerServiceListQuery = ICustomerServiceFilters & IListRowsRequest;
