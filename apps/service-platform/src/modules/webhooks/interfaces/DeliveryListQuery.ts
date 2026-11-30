import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { DeliveryFilters } from "./DeliveryFilters.ts";

/**
 * One page of deliveries to read: filters, order, cursor and size.
 */
export type DeliveryListQuery = DeliveryFilters & ListRowsRequest;
