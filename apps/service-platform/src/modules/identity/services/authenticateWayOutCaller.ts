import { attemptSync, isUuid } from "@fundusstack/core";
import { WAY_OUT_AUDIENCE } from "@fundusstack/server";
import { decodeJwt } from "jose";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { platformSlug } from "../../../shared/outbox/index.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { verifyServiceJwt } from "../../../shared/signing/index.ts";
import { findTenantById } from "../../tenancy/index.ts";

/**
 * Who calls the way out of the gateway: a JWT that the platform signed for
 * `aud` `gateway`, issued for the tenant it names, to a service of the
 * installation or to the platform itself. It is checked with the verifier
 * every service uses (policy § 9.6 (4)). The status of the tenant is not
 * asked for: who may get a JWT for it decides that.
 *
 * @param context - The request of the gateway.
 * @param token - The JWT of the service.
 * @returns The tenant of the call, or `undefined` when the JWT is refused.
 */
export async function authenticateWayOutCaller(
  context: RequestContext,
  token: string,
): Promise<{ readonly tenantId: string } | undefined> {
  const claimed = unverifiedIssuerOf(token);
  if (claimed === undefined) return undefined;
  const tenant = await findTenantById(context, { tenantId: claimed.tenantId });
  if (tenant === undefined) return undefined;
  const claims = await verifyServiceJwt(context, {
    token,
    audience: WAY_OUT_AUDIENCE,
    tenantId: tenant.id,
    issuer: `${claimed.protocol}//${tenant.host}/`,
    origin: context.url.origin,
  });
  if (claims === undefined) return undefined;
  const caller = claims.client_id;
  if (caller !== platformSlug && findRegisteredProduct(context, caller) === undefined) return undefined;
  return { tenantId: tenant.id };
}

/**
 * The tenant and the scheme of the issuer as the token claims them, only to
 * choose what to verify it against: the scheme is the one the service got its
 * JWT with, which need not be the one the gateway asks with.
 */
function unverifiedIssuerOf(
  token: string,
): { readonly tenantId: string; readonly protocol: "http:" | "https:" } | undefined {
  const decoded = attemptSync(() => decodeJwt(token));
  if (!decoded.isOk) return undefined;
  const { tenantId, iss } = decoded.value;
  if (typeof tenantId !== "string" || !isUuid(tenantId) || typeof iss !== "string") return undefined;
  return { tenantId, protocol: iss.startsWith("http:") ? "http:" : "https:" };
}
