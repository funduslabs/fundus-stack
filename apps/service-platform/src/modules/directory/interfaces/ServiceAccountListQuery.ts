import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { ServiceAccountFilters } from "./ServiceAccountFilters.ts";

/**
 * One page of service accounts to read: filters, order, cursor and size.
 */
export type ServiceAccountListQuery = ServiceAccountFilters & ListRowsRequest;
