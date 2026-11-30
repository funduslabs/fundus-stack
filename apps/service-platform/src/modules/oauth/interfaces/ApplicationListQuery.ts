import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { ApplicationFilters } from "./ApplicationFilters.ts";

/**
 * One page of applications to read: filters, order, cursor and size.
 */
export type ApplicationListQuery = ApplicationFilters & ListRowsRequest;
