import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IDeliveryFilters } from "./IDeliveryFilters.ts";

/**
 * One page of deliveries to read: filters, order, cursor and size.
 */
export type IDeliveryListQuery = IDeliveryFilters & IListRowsRequest;
