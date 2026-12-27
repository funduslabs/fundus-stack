/**
 * What `DELETE /proxy-routes/{id}` asks for.
 */
export interface IDeleteProxyRouteArgs {
  /** Id of the route in the path. */
  readonly proxyRouteId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
