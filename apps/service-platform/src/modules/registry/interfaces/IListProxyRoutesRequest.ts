import type { IListProxyRoutesQuery } from "./IListProxyRoutesQuery.ts";

/**
 * What `listProxyRoutesHandler` reads from the request.
 */
export interface IListProxyRoutesRequest {
  /** The validated query parameters. */
  readonly query: IListProxyRoutesQuery;
}
