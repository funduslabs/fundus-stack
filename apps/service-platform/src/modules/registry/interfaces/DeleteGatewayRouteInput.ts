/**
 * What `DELETE /gateway-routes/{id}` asks for.
 */
export interface DeleteGatewayRouteInput {
  /** Id of the route in the path. */
  readonly gatewayRouteId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
