import type { GatewayRoutesUpdateDocument } from "./GatewayRoutesUpdateDocument.ts";

/**
 * What `PATCH /gateway-routes/{id}` asks for.
 */
export interface UpdateGatewayRouteInput {
  /** Id of the route in the path. */
  readonly gatewayRouteId: string;
  /** The update document. */
  readonly document: GatewayRoutesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
