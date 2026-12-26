import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateGatewayRouteArgs } from "./ICreateGatewayRouteArgs.ts";
import type { IGatewayRoute } from "./IGatewayRoute.ts";
import type { IUpdateGatewayRouteArgs } from "./IUpdateGatewayRouteArgs.ts";
import type { IVersionedGatewayRoute } from "./IVersionedGatewayRoute.ts";

/**
 * The gateway routes of the calling service, `/gateway-routes`: targets
 * outside the installation that signed-in callers of the organisation reach
 * at `/api/<slug>/v1/proxy/<target>/…` through the gateway, with a JWT whose
 * `aud` is `<slug>/<target>`. Server transports with the service's own
 * credential only (client credentials); every other credential is `403`.
 */
export interface IGatewayRoutesResource extends IListOperations<ISortedListSelection<object>, IGatewayRoute> {
  /** `GET /gateway-routes/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedGatewayRoute, IApiError>>;
  /**
   * `POST /gateway-routes`: registers a route, off unless `isEnabled`. A
   * target the service has a route to is a `409` `conflict`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: ICreateGatewayRouteArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedGatewayRoute, IApiError>>;
  /** `PATCH /gateway-routes/{id}` with `If-Match`: changes it, or switches it on or off. */
  readonly update: (
    id: string,
    input: IUpdateGatewayRouteArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedGatewayRoute, IApiError>>;
  /** `DELETE /gateway-routes/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
