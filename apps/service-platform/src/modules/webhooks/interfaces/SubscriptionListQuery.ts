import type { IListRowsRequest } from "@fundusstack/server";
import type { SubscriptionFilters } from "./SubscriptionFilters.ts";

/**
 * One page of subscriptions to read: filters, order, cursor and size.
 */
export type SubscriptionListQuery = SubscriptionFilters & IListRowsRequest;
