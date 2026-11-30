import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { SubscriptionFilters } from "./SubscriptionFilters.ts";

/**
 * One page of subscriptions to read: filters, order, cursor and size.
 */
export type SubscriptionListQuery = SubscriptionFilters & ListRowsRequest;
