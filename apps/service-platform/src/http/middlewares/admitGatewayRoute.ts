import { FundusError } from "@fundusstack/core";
import type { GatewayRouteAudience } from "../../interfaces/GatewayRouteAudience.ts";
import { lookupGatewayRoute } from "../../services/lookupGatewayRoute.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../shared/requestTenantOf.ts";

/**
 * The admission of a call through a gateway route
 * (`/api/<slug>/v1/proxy/<target>/…`) of the tenant of the JWT: `404`
 * unless the service registered a route to that target in this tenant and
 * switched it on, exactly like a path that does not exist, so a route of
 * another tenant or one that is off is never found. Otherwise the answer
 * names the target's address (`base`), the path below the route with the
 * query, the tenant (`tenantId`) whose client certificate the gateway
 * presents, the authority of the target's server certificate
 * (`certificateAuthority`) when the route names one, a public authority
 * otherwise, and `route: true`, so the gateway marks what it answers
 * itself.
 */
export async function admitGatewayRoute(
  caller: RequestContext,
  input: { readonly route: GatewayRouteAudience; readonly path: string },
): Promise<Response> {
  const route = await lookupGatewayRoute(caller, input.route);
  if (route === undefined) {
    throw new FundusError("not_found", `No operation has the path ${caller.url.pathname}.`, { status: 404 });
  }
  return Response.json({
    base: route.url,
    path: input.path,
    tenantId: requestTenantOf(caller).id,
    ...(route.certificateAuthority === null ? {} : { certificateAuthority: route.certificateAuthority }),
    route: true,
  });
}
