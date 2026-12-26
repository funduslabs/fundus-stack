import { isUuid } from "@fundusstack/platform-sdk/core";
import type { IPlatformJwtClaims } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isDemoService } from "../../../services/isDemoService.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IAuthenticateProductJwtArgs } from "../../../interfaces/IAuthenticateProductJwtArgs.ts";
import type { IExchangedJwtCredential } from "../../../interfaces/IExchangedJwtCredential.ts";
import type { IProductJwtCredential } from "../../../interfaces/IProductJwtCredential.ts";
import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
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
 * also that of another service of the installation, `act` the service),
 * whose principal is that caller while it may still act; its credential
 * names the acting service.
 * Anything else is `undefined`, a JWT issued for a product (`aud` the
 * product) too: a service never sends on the JWT it received (§ 9.7 (1)).
 *
 * @param context - The request context, whose origin the JWT is verified against and which records the caller.
 * @param input - The tenant of the host and the presented JWT.
 * @returns The principal, or `undefined` when the JWT does not authenticate.
 */
export async function authenticateProductJwt(
  context: IRequestContext,
  input: IAuthenticateProductJwtArgs,
): Promise<IPrincipal | undefined> {
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: PLATFORM,
    tenantId: input.tenant.id,
    issuer: tenantIssuerOf(input.tenant),
    origin: context.url.origin,
  });
  if (claims === undefined) return undefined;
  context.identifyCaller(claims);
  const tenantId = input.tenant.id;
  const credential = callerCredentialOf(claims);
  if (credential === undefined) return undefined;
  if (findRegisteredProduct(claims.sub) !== undefined) {
    return {
      type: "service_account",
      id: claims.sub,
      tenantId,
      // With `act` another service sends it, which must not pass for the service itself.
      credential: claims.act === undefined ? { type: "serviceCredential", tokenId: claims.jti } : credential,
    };
  }
  // While a demo is `closing`, no person and no account acts in it, whatever token it still has.
  if (!isUuid(claims.sub) || input.tenant.phase === "closing") return undefined;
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
 * else exchanged or got by jwt-bearer by the registered service in `act`, or
 * got by the service for demos for an invented person of a demo it fills;
 * `undefined` for another service.
 */
function callerCredentialOf(
  claims: IPlatformJwtClaims,
): IExchangedJwtCredential | IProductJwtCredential | undefined {
  if (claims.act === undefined) return { type: "exchangedJwt", tokenId: claims.jti };
  const service = claims.act.sub;
  if (findRegisteredProduct(service) === undefined && !isDemoService(service)) return undefined;
  return { type: "productJwt", product: service, tokenId: claims.jti };
}
