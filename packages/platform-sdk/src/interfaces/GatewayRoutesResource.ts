import type {
  IApiError,
  IListOperations,
  IRequestSettings,
  ISortedListSelection,
} from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreateGatewayRouteInput } from "./CreateGatewayRouteInput.ts";
import type { GatewayRoute } from "./GatewayRoute.ts";
import type { UpdateGatewayRouteInput } from "./UpdateGatewayRouteInput.ts";
import type { VersionedGatewayRoute } from "./VersionedGatewayRoute.ts";

/**
 * The gateway routes of the calling service, `/gateway-routes`: targets
 * outside the installation that signed-in callers of the organisation reach
 * at `/api/<slug>/v1/proxy/<target>/…` through the gateway, with a JWT whose
 * `aud` is `<slug>/<target>`. Server transports with the service's own
 * credential only (client credentials); every other credential is `403`.
 */
export interface GatewayRoutesResource extends IListOperations<ISortedListSelection<object>, GatewayRoute> {
  /** `GET /gateway-routes/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedGatewayRoute, IApiError>>;
  /**
   * `POST /gateway-routes`: registers a route, off unless `isEnabled`. A
   * target the service has a route to is a `409` `conflict`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: CreateGatewayRouteInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedGatewayRoute, IApiError>>;
  /** `PATCH /gateway-routes/{id}` with `If-Match`: changes it, or switches it on or off. */
  readonly update: (
    id: string,
    input: UpdateGatewayRouteInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedGatewayRoute, IApiError>>;
  /** `DELETE /gateway-routes/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
