import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";

/**
 * Turns a gateway route into its `gateway-routes` resource.
 *
 * @param gatewayRoute - The gateway route as stored.
 * @returns The `gateway-routes` resource.
 */
export function toGatewayRouteResource(gatewayRoute: IGatewayRoute): IJsonApiResource {
  return {
    type: "gateway-routes",
    id: gatewayRoute.id,
    attributes: {
      service: gatewayRoute.service,
      target: gatewayRoute.target,
      url: gatewayRoute.url,
      certificateAuthority: gatewayRoute.certificateAuthority,
      isEnabled: gatewayRoute.isEnabled,
      createdAt: gatewayRoute.createdAt.toISOString(),
      updatedAt: gatewayRoute.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/gateway-routes/${gatewayRoute.id}` },
  };
}
