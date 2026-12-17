import type { ListGatewayRoutesQuery } from "./ListGatewayRoutesQuery.ts";

/**
 * What `listGatewayRoutesHandler` reads from the request.
 */
export interface ListGatewayRoutesRequest {
  /** The validated query parameters. */
  readonly query: ListGatewayRoutesQuery;
}
