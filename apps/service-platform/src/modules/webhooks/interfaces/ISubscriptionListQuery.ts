import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ISubscriptionFilters } from "./ISubscriptionFilters.ts";

/**
 * One page of subscriptions to read: filters, order, cursor and size.
 */
export type ISubscriptionListQuery = ISubscriptionFilters & IListRowsRequest;
