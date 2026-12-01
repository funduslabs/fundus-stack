import type { ListRowsRequest } from "@funduslabs/server";
import type { SubscriptionFilters } from "./SubscriptionFilters.ts";

/**
 * One page of subscriptions to read: filters, order, cursor and size.
 */
export type SubscriptionListQuery = SubscriptionFilters & ListRowsRequest;
