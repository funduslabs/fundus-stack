import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readBearerToken, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IPrincipal } from "../interfaces/IPrincipal.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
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
 * answer only through the operator address. An operation for demos accepts only
 * the JWT for the installation of the service that manages the demos, and no
 * other operation does. Anything else is `401`
 * `unauthenticated`; no session cookie or opaque token counts here.
 *
 * @param context - The operations context with the request and its host.
 * @param options - Whether a tenant that is being deleted is accepted, and whether it is an operation for demos.
 * @returns The tenant (absent for an operator) and the principal, or `unauthenticated`.
 */
export async function authenticateJwtCaller(
  context: IOperationsContext,
  options: { readonly isBeingDeleted: boolean; readonly isForDemos?: boolean },
): Promise<IResult<{ readonly tenant?: ITenant; readonly principal: IPrincipal }, IRequestError>> {
  const token = readBearerToken(context.request);
  if (options.isForDemos === true) return authenticateDemosCaller(context, token);
  const tenant =
    token === undefined ? undefined : await tenantOfJwt({ token, isBeingDeleted: options.isBeingDeleted });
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

/** The service that manages the demos, of its JWT for the installation. */
async function authenticateDemosCaller(
  context: IOperationsContext,
  token: string | undefined,
): Promise<IResult<{ readonly principal: IPrincipal }, IRequestError>> {
  const service =
    token === undefined ? undefined : await context.httpOperations.authenticateDemoServiceJwt(context, token);
  return service === undefined ? err(refused()) : ok({ principal: service });
}

/** The one answer to every request without a JWT that checks out. */
function refused(): IRequestError {
  return { code: "unauthenticated", detail: "A valid credential is required." };
}
