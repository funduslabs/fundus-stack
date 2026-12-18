import { err, type IResult, ok } from "@fundusstack/core";
import { readBearerToken, type RequestError } from "@fundusstack/server";
import type { Principal } from "../interfaces/Principal.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { isInternalHost } from "./isInternalHost.ts";
import { tenantOfJwt } from "./tenantOfJwt.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Authenticates the bearer token of an operation that takes only a platform
 * JWT, and takes the tenant from it, never from `Host` (note "Tenancy",
 * Addressing): `service-gateway` resolved the address and exchanged the
 * client's credential, and a service of the installation calls the internal
 * address with its own JWT.
 *
 * A JWT with `tenantId` must name an active tenant (with `beingDeleted`,
 * also one being deleted) and verify as that tenant's, so its `iss` must be
 * that tenant's issuer (`authenticateProductJwt`). A JWT without `tenantId`
 * is an operator's (`authenticateOperatorJwt`: the operator address as
 * `iss`), never on the internal address, so the operations for operators
 * answer only through the operator address. Anything else is `401`
 * `unauthenticated`; no session cookie or opaque token counts here.
 */
export async function authenticateJwtCaller(
  context: RequestContext,
  options: { readonly beingDeleted: boolean },
): Promise<IResult<{ readonly tenant?: Tenant; readonly principal: Principal }, RequestError>> {
  const token = readBearerToken(context.request);
  const tenant =
    token === undefined
      ? undefined
      : await tenantOfJwt(context, { token, beingDeleted: options.beingDeleted });
  if (token === undefined || tenant === undefined) return err(refused());
  if (tenant === "none") {
    const operator = isInternalHost(usePlatformConfig(), context.url.host)
      ? undefined
      : await context.httpOperations.authenticateOperatorJwt(context, { token });
    if (operator === undefined) return err(refused());
    return ok({ principal: operator });
  }
  const principal = await context.httpOperations.authenticateProductJwt(
    { ...context, tenant },
    { tenant, token },
  );
  if (principal === undefined) return err(refused());
  return ok({ tenant, principal });
}

/** The one answer to every request without a JWT that checks out. */
function refused(): RequestError {
  return { code: "unauthenticated", detail: "A valid credential is required." };
}
