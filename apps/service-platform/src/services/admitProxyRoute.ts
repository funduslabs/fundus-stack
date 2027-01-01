import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IProxyRouteAudience } from "../interfaces/IProxyRouteAudience.ts";
import { lookupProxyRoute } from "./lookupProxyRoute.ts";
import { refuseBlockedAddress } from "./refuseBlockedAddress.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The admission of a call through a proxy route
 * (`/api/<slug>/v1/proxy/<target>/…`) of the tenant of the JWT: `404`
 * unless the service registered a route to that target in this tenant and
 * switched it on, exactly like a path that does not exist, so a route of
 * another tenant or one that is off is never found. Otherwise the answer
 * names the target's address (`base`), the path below the route with the
 * query, the tenant (`tenantId`) whose client certificate the proxy
 * presents, the authority of the target's server certificate
 * (`certificateAuthority`) when the route names one, a public authority
 * otherwise, and `route: true`, so the proxy marks what it answers
 * itself. A target at a blocked address is `outbound_address_blocked`.
 *
 * @param caller - The request context of the admission, with the tenant and the URL.
 * @param input - The service and target the JWT is for, and the path below the route with the query.
 * @returns The admission answer, `not_found` for a route that does not exist or is switched off, or `outbound_address_blocked`.
 */
export async function admitProxyRoute(
  caller: IRequestContext,
  input: { readonly route: IProxyRouteAudience; readonly path: string },
): Promise<IResult<Response, IRequestError>> {
  const route = await lookupProxyRoute(caller, input.route);
  if (!route.isOk) return route;
  if (route.value === undefined || caller.tenant === undefined) {
    return err({ code: "not_found", detail: `No operation has the path ${caller.url.pathname}.` });
  }
  const { url, certificateAuthority } = route.value;
  const reachable = await refuseBlockedAddress(caller, { tenantId: caller.tenant.id, url });
  if (!reachable.isOk) return reachable;
  return ok(
    Response.json({
      base: url,
      path: input.path,
      tenantId: caller.tenant.id,
      ...(certificateAuthority === null ? {} : { certificateAuthority }),
      route: true,
    }),
  );
}
