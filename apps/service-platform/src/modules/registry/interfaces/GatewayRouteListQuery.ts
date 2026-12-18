import type { IListRowsRequest } from "@fundusstack/server";

/**
 * One page of the gateway routes of a service to read: order, cursor and size.
 */
export type GatewayRouteListQuery = { readonly service: string } & IListRowsRequest;
