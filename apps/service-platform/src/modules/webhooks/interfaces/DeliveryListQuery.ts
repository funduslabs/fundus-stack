import type { IListRowsRequest } from "@fundusstack/server";
import type { DeliveryFilters } from "./DeliveryFilters.ts";

/**
 * One page of deliveries to read: filters, order, cursor and size.
 */
export type DeliveryListQuery = DeliveryFilters & IListRowsRequest;
