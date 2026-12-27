import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/**
 * One page of the proxy routes of a service to read: order, cursor and size.
 */
export type IProxyRouteListQuery = { readonly service: string } & IListRowsRequest;
