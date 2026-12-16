import { FundusError, isUuid } from "@fundusstack/core";
import { readBearerToken } from "@fundusstack/server";
import { decodeJwt } from "jose";
import { authenticateProductJwt, type Principal } from "../../modules/identity/index.ts";
import { findTenantById, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * Authenticates a request on the internal address, where the tenant comes
 * from the JWT and never from `Host` (Tenancy › Addressing (5)): the bearer
 * token must be a platform JWT with a `tenantId` of an active tenant (with
 * `beingDeleted`, also one being deleted) that verifies as on that tenant's
 * host, so its `iss` must be that tenant's issuer (`authenticateProductJwt`).
 * Anything else, a JWT without `tenantId` included, is `401`
 * `unauthenticated`; no session cookie or opaque token counts here.
 */
export async function authenticateInternalJwt(
  context: RequestContext,
  options: { readonly beingDeleted: boolean },
): Promise<{ readonly tenant: Tenant; readonly principal: Principal }> {
  const token = readBearerToken(context.request);
  const tenantId = token === undefined || !JWT_PATTERN.test(token) ? undefined : unverifiedTenantOf(token);
  const tenant = tenantId === undefined ? undefined : await findTenantById(context, { tenantId });
  const served = tenant?.status === "active" || (options.beingDeleted && tenant?.status === "being_deleted");
  if (token === undefined || tenant === undefined || !served) throw refused();
  const principal = await authenticateProductJwt({ ...context, tenant }, { tenant, token });
  if (principal === undefined) throw refused();
  return { tenant, principal };
}

/** `tenantId` as the token claims it, only to choose the tenant to verify it against. */
function unverifiedTenantOf(token: string): string | undefined {
  try {
    const { tenantId } = decodeJwt(token);
    return typeof tenantId === "string" && isUuid(tenantId) ? tenantId : undefined;
  } catch {
    return undefined;
  }
}

/** The one answer to every request the internal address does not let in. */
function refused(): FundusError {
  return new FundusError("unauthenticated", "A platform JWT of a tenant is required here.", { status: 401 });
}
