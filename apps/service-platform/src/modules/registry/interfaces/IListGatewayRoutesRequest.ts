import type { IListGatewayRoutesQuery } from "./IListGatewayRoutesQuery.ts";

/**
 * What `listGatewayRoutesHandler` reads from the request.
 */
export interface IListGatewayRoutesRequest {
  /** The validated query parameters. */
  readonly query: IListGatewayRoutesQuery;
}
