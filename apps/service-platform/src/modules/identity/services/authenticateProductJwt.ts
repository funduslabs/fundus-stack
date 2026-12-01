import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { verifyPlatformJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { AuthenticateProductJwtInput } from "../interfaces/AuthenticateProductJwtInput.ts";
import type { Principal } from "../interfaces/Principal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/** `sub` of a product credential: `product:<slug>`. */
const PRODUCT_SUBJECT = /^product:([a-z0-9-]+)$/u;

/**
 * Authenticates a JWT the platform signed (security scheme `productJwt`)
 * on a tenant host: it must verify against the published keys and be
 * issued by and for the host's tenant. A product credential (`aud:
 * platform`, `sub: product:<slug>`) of a configured product is that
 * product's principal; a product JWT the proxy minted, forwarded by the
 * product it was minted for (`aud` = that product), is its caller, while
 * that caller may still act (ADR G-0012 §5.1). Anything else is `undefined`.
 */
export async function authenticateProductJwt(
  context: RequestContext,
  input: AuthenticateProductJwtInput,
): Promise<Principal | undefined> {
  const claims = await verifyPlatformJwt(context, input.token);
  if (claims === undefined || claims.tenantId !== input.tenant.id) return undefined;
  if (claims.iss !== tenantIssuerOf(context, input.tenant) || typeof claims.jti !== "string")
    return undefined;
  const audience = claims.aud;
  const product = PRODUCT_SUBJECT.exec(claims.sub ?? "")?.[1];
  if (audience === "platform" && claims.principalType === "product" && product !== undefined) {
    if (findRegisteredProduct(context, product) === undefined) return undefined;
    return {
      type: "product",
      id: product,
      tenantId: input.tenant.id,
      credential: { type: "productCredential", tokenId: claims.jti },
    };
  }
  const principalType = claims.principalType;
  if (typeof audience !== "string" || findRegisteredProduct(context, audience) === undefined)
    return undefined;
  if ((principalType !== "user" && principalType !== "service_account") || claims.sub === undefined)
    return undefined;
  const subjectId = claims.sub;
  const tokenId = claims.jti;
  return withTenantTransaction(context, {
    tenantId: input.tenant.id,
    work: (transaction) =>
      activePrincipalOf(transaction, {
        principalType,
        subjectId,
        credential: { type: "productJwt", product: audience, tokenId },
      }),
  });
}
