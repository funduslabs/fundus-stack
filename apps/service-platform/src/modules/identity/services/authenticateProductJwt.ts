import { decodeJwt } from "jose";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { verifyServiceJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { AuthenticateProductJwtInput } from "../interfaces/AuthenticateProductJwtInput.ts";
import type { Principal } from "../interfaces/Principal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/** `sub` of a product credential: `product:<slug>`. */
const PRODUCT_SUBJECT = /^product:([a-z0-9-]+)$/u;

/**
 * Authenticates a JWT the platform signed (security scheme `productJwt`)
 * on a tenant host: it must verify as every service verifies one (policy
 * § 9.6 (4)) for the host's tenant. With `aud: platform` it is the product
 * credential of a configured product (`sub: product:<slug>`). Anything else
 * is `undefined`, except the temporary case below.
 *
 * Temporary until FUN-190: a JWT the proxy minted for a product, forwarded
 * by that product (`aud` = the product), is its caller while that caller may
 * still act. It goes away with token exchange, which gives a product a JWT
 * with `aud: platform` instead.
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
  const tenantId = input.tenant.id;
  if (audience === "platform") {
    const product = PRODUCT_SUBJECT.exec(claims.sub)?.[1];
    if (product === undefined || findRegisteredProduct(context, product) === undefined) return undefined;
    return {
      type: "product",
      id: product,
      tenantId,
      credential: { type: "productCredential", tokenId: claims.jti },
    };
  }
  const subject = {
    subjectId: claims.sub,
    credential: { type: "productJwt", product: audience, tokenId: claims.jti },
  } as const;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) =>
      (await activePrincipalOf(transaction, { ...subject, principalType: "user" })) ??
      activePrincipalOf(transaction, { ...subject, principalType: "service_account" }),
  });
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
