import type { IJsonApiResource } from "@fundusstack/server";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";

/**
 * Turns a gateway route into its `gateway-routes` resource.
 */
export function toGatewayRouteResource(gatewayRoute: GatewayRoute): IJsonApiResource {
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
