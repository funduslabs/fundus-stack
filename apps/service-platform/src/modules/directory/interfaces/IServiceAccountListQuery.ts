import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IServiceAccountFilters } from "./IServiceAccountFilters.ts";

/**
 * One page of service accounts to read: filters, order, cursor and size.
 */
export type IServiceAccountListQuery = IServiceAccountFilters & IListRowsRequest;
