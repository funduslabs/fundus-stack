import { isUuid } from "@fundusstack/core";
import type { PlatformJwtClaims } from "@fundusstack/server";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/findRegisteredProduct.ts";
import { verifyServiceJwt } from "../../../shared/signing/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { AuthenticateProductJwtInput } from "../../../interfaces/AuthenticateProductJwtInput.ts";
import type { ExchangedJwtCredential } from "../../../interfaces/ExchangedJwtCredential.ts";
import type { ProductJwtCredential } from "../../../interfaces/ProductJwtCredential.ts";
import type { Principal } from "../../../interfaces/Principal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/** The receiver of every JWT the platform accepts from a service. */
const PLATFORM = "platform";

/**
 * Authenticates a JWT the platform signed (security scheme `productJwt`)
 * on a tenant host: it must verify as every service verifies one (policy
 * § 9.6 (4)) for the host's tenant, with `aud: platform`. It is one of
 * three kinds: the JWT `service-gateway` got for a session cookie or an opaque
 * token (`sub` is the user or service account, no `act`), whose principal is
 * that caller while it may still act; the JWT of a service of the
 * installation for itself (client
 * credentials, `sub` is the slug of the service), whose principal
 * is its service account, or the JWT a service got by token exchange for its
 * caller or by jwt-bearer for a user (`sub` is the user or service account,
 * `act` the service), whose principal is that caller while it may still act.
 * Anything else is `undefined`, a JWT issued for a product (`aud` the
 * product) too: a service never sends on the JWT it received (§ 9.7 (1)).
 */
export async function authenticateProductJwt(
  context: RequestContext,
  input: AuthenticateProductJwtInput,
): Promise<Principal | undefined> {
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: PLATFORM,
    tenantId: input.tenant.id,
    issuer: tenantIssuerOf(context, input.tenant),
    origin: context.url.origin,
  });
  if (claims === undefined) return undefined;
  context.identifyCaller(claims);
  const tenantId = input.tenant.id;
  if (findRegisteredProduct(context, claims.sub) !== undefined) {
    return {
      type: "service_account",
      id: claims.sub,
      tenantId,
      credential: { type: "serviceCredential", tokenId: claims.jti },
    };
  }
  const credential = callerCredentialOf(context, claims);
  if (credential === undefined || !isUuid(claims.sub)) return undefined;
  const subject = { subjectId: claims.sub, credential };
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) =>
      (await activePrincipalOf(transaction, { ...subject, principalType: "user" })) ??
      activePrincipalOf(transaction, { ...subject, principalType: "service_account" }),
  });
}

/**
 * How a caller's JWT came about: without `act` from the gateway's exchange,
 * else exchanged or got by jwt-bearer by the registered service in `act`;
 * `undefined` for another service.
 */
function callerCredentialOf(
  context: RequestContext,
  claims: PlatformJwtClaims,
): ExchangedJwtCredential | ProductJwtCredential | undefined {
  if (claims.act === undefined) return { type: "exchangedJwt", tokenId: claims.jti };
  const service = claims.act.sub;
  if (findRegisteredProduct(context, service) === undefined) return undefined;
  return { type: "productJwt", product: service, tokenId: claims.jti };
}
