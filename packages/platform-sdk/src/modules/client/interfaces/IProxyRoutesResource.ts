import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateProxyRouteArgs } from "./ICreateProxyRouteArgs.ts";
import type { IProxyRoute } from "./IProxyRoute.ts";
import type { IUpdateProxyRouteArgs } from "./IUpdateProxyRouteArgs.ts";
import type { IVersionedProxyRoute } from "./IVersionedProxyRoute.ts";

/**
 * The proxy routes of the calling service, `/proxy-routes`: targets
 * outside the installation that signed-in callers of the organisation reach
 * at `/api/<slug>/v1/proxy/<target>/…` through the proxy, with a JWT whose
 * `aud` is `<slug>/<target>`. Server transports with the service's own
 * credential only (client credentials); every other credential is `403`.
 */
export interface IProxyRoutesResource extends IListOperations<ISortedListSelection<object>, IProxyRoute> {
  /** `GET /proxy-routes/{id}`, with its `etag`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IVersionedProxyRoute, IApiError>>;
  /**
   * `POST /proxy-routes`: registers a route, off unless `isEnabled`. A
   * target the service has a route to is a `409` `conflict`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: ICreateProxyRouteArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedProxyRoute, IApiError>>;
  /** `PATCH /proxy-routes/{id}` with `If-Match`: changes it, or switches it on or off. */
  readonly update: (
    id: string,
    input: IUpdateProxyRouteArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedProxyRoute, IApiError>>;
  /** `DELETE /proxy-routes/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
