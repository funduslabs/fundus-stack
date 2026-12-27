import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the gateway routes of a service to read: order, cursor and size.
 */
export type IGatewayRouteListQuery = { readonly service: string } & IListRowsRequest;
