/**
 * Names one proxy route of a service.
 */
export interface IProxyRouteId {
  /** Slug of the service that registered it. */
  readonly service: string;
  /** Id of the route. */
  readonly proxyRouteId: string;
}
