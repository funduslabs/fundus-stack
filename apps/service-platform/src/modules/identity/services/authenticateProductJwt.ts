import { isUuid } from "@fundusstack/core";
import type { PlatformJwtClaims } from "@fundusstack/server";
import { decodeJwt } from "jose";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { verifyServiceJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { AuthenticateProductJwtInput } from "../interfaces/AuthenticateProductJwtInput.ts";
import type { ExchangedJwtCredential } from "../interfaces/ExchangedJwtCredential.ts";
import type { ProductJwtCredential } from "../interfaces/ProductJwtCredential.ts";
import type { Principal } from "../interfaces/Principal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/**
 * Authenticates a JWT the platform signed (security scheme `productJwt`)
 * on a tenant host: it must verify as every service verifies one (policy
 * § 9.6 (4)) for the host's tenant. With `aud: platform` it is one of three
 * kinds: the JWT `service-gateway` got for a session cookie or an opaque
 * token (`sub` is the user or service account, no `act`), whose principal is
 * that caller while it may still act; the JWT of a service of the
 * installation for itself (client
 * credentials, `sub` is the slug of the service), whose principal
 * is its service account, or the JWT a service got by token exchange for its
 * caller (`sub` is the user or service account, `act` the service), whose
 * principal is that caller while it may still act. Anything else is
 * `undefined`, except the temporary case below.
 *
 * Temporary until FUN-190: a JWT the proxy minted for a product, forwarded
 * by that product (`aud` = the product), is its caller while that caller may
 * still act. It goes away when the products exchange tokens.
 */
export async function authenticateProductJwt(
  context: RequestContext,
  input: AuthenticateProductJwtInput,
): Promise<Principal | undefined> {
  const audience = unverifiedAudienceOf(input.token);
  if (audience === undefined) return undefined;
  if (audience !== "platform" && findRegisteredProduct(context, audience) === undefined) return undefined;
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience,
    tenantId: input.tenant.id,
    issuer: tenantIssuerOf(context, input.tenant),
    origin: context.url.origin,
  });
  if (claims === undefined) return undefined;
  context.identifyCaller(claims);
  const tenantId = input.tenant.id;
  if (audience === "platform" && findRegisteredProduct(context, claims.sub) !== undefined) {
    return {
      type: "service_account",
      id: claims.sub,
      tenantId,
      credential: { type: "serviceCredential", tokenId: claims.jti },
    };
  }
  const credential = callerCredentialOf(context, { audience, claims });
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
 * How a caller's JWT came about: without `act` for the platform from the
 * gateway's exchange, else forwarded or exchanged by the registered service
 * in `act` (or, for a product JWT, in `aud`); `undefined` for another service.
 */
function callerCredentialOf(
  context: RequestContext,
  input: { readonly audience: string; readonly claims: PlatformJwtClaims },
): ExchangedJwtCredential | ProductJwtCredential | undefined {
  const { audience, claims } = input;
  if (audience === "platform" && claims.act === undefined) {
    return { type: "exchangedJwt", tokenId: claims.jti };
  }
  const service = audience === "platform" ? claims.act?.sub : audience;
  if (service === undefined || findRegisteredProduct(context, service) === undefined) return undefined;
  return { type: "productJwt", product: service, tokenId: claims.jti };
}

/** `aud` as the token claims it, only to choose what to verify it against. */
function unverifiedAudienceOf(token: string): string | undefined {
  try {
    const { aud } = decodeJwt(token);
    return typeof aud === "string" ? aud : undefined;
  } catch {
    return undefined;
  }
}
