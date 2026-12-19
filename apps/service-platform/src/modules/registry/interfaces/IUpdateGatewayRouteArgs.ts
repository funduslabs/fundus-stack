import type { IGatewayRoutesUpdateDocument } from "./IGatewayRoutesUpdateDocument.ts";

/**
 * What `PATCH /gateway-routes/{id}` asks for.
 */
export interface IUpdateGatewayRouteArgs {
  /** Id of the route in the path. */
  readonly gatewayRouteId: string;
  /** The update document. */
  readonly document: IGatewayRoutesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
