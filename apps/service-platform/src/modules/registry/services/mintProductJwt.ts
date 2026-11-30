import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { signPlatformJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";

/** Lifetime of a product JWT (ADR G-0012 §4). */
const PRODUCT_JWT_SECONDS = 60;

/**
 * Mints the JWT the proxy sends to a product with every request (ADR
 * G-0012 §4): issued by the tenant issuer for the product (`aud`), naming
 * the caller (`sub`, `principalType`) and the tenant, valid 60 seconds;
 * for an OAuth access token the application acting for the user is
 * `act.sub` (RFC 8693 §4.1). It carries no scopes, roles or permissions.
 */
export async function mintProductJwt(context: RequestContext, input: ProductSlugInput): Promise<string> {
  const tenant = requestTenantOf(context);
  const principal = context.principal;
  if (principal === undefined || (principal.type !== "user" && principal.type !== "service_account")) {
    throw new Error("Only users and service accounts call products through the proxy.");
  }
  const jwt = await signPlatformJwt(context, {
    claims: {
      iss: tenantIssuerOf(context, tenant),
      aud: input.product,
      sub: principal.id,
      principalType: principal.type,
      tenantId: tenant.id,
      ...(principal.credential.type === "oauthAccessToken"
        ? { act: { sub: principal.credential.applicationId } }
        : {}),
    },
    type: "JWT",
    lifetimeSeconds: PRODUCT_JWT_SECONDS,
  });
  return jwt.token;
}
