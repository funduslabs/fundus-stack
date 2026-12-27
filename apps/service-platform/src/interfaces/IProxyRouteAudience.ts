/**
 * The receiver of a call through a proxy route, `<service>/<target>` as
 * the `aud` of its JWT (policy 09 § 9.6 (2)).
 */
export interface IProxyRouteAudience {
  /** Slug of the service of the installation that registered the route. */
  readonly service: string;
  /** Name of the target. */
  readonly target: string;
}
