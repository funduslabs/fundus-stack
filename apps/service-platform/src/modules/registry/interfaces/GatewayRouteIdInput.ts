/**
 * Names one gateway route of a service.
 */
export interface GatewayRouteIdInput {
  /** Slug of the service that registered it. */
  readonly service: string;
  /** Id of the route. */
  readonly gatewayRouteId: string;
}
