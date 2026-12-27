import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";

/**
 * Turns a proxy route into its `proxy-routes` resource.
 *
 * @param proxyRoute - The proxy route as stored.
 * @returns The `proxy-routes` resource.
 */
export function toProxyRouteResource(proxyRoute: IProxyRoute): IJsonApiResource {
  return {
    type: "proxy-routes",
    id: proxyRoute.id,
    attributes: {
      service: proxyRoute.service,
      target: proxyRoute.target,
      url: proxyRoute.url,
      certificateAuthority: proxyRoute.certificateAuthority,
      isEnabled: proxyRoute.isEnabled,
      createdAt: proxyRoute.createdAt.toISOString(),
      updatedAt: proxyRoute.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/proxy-routes/${proxyRoute.id}` },
  };
}
