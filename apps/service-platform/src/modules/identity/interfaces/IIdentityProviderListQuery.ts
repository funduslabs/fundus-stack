import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IIdentityProviderFilters } from "./IIdentityProviderFilters.ts";

/**
 * One page of identity providers to read: filters, order, cursor and size.
 */
export type IIdentityProviderListQuery = IIdentityProviderFilters & IListRowsRequest;
