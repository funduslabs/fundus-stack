import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { signServiceJwt } from "../../../shared/signing/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { Principal } from "../../identity/index.ts";
import type { ProductSlugInput } from "../interfaces/ProductSlugInput.ts";

/** `client_id` of a call made with a browser session: the platform's own frontend. */
const SESSION_CLIENT_ID = "platform";

/**
 * Mints the JWT the proxy sends to a product with every request (policy
 * § 9.6): issued by the tenant issuer for the product (`aud`), naming the
 * caller (`sub`), the tenant and the client (`client_id`): the application
 * of an OAuth access token, `platform` for a browser session, else the
 * caller. It carries no scopes, roles or permissions.
 */
export async function mintProductJwt(context: RequestContext, input: ProductSlugInput): Promise<string> {
  const tenant = requestTenantOf(context);
  const principal = context.principal;
  if (principal === undefined || (principal.type !== "user" && principal.type !== "service_account")) {
    throw new Error("Only users and service accounts call products through the proxy.");
  }
  const jwt = await signServiceJwt(context, {
    issuer: tenantIssuerOf(context, tenant),
    audience: input.product,
    subject: principal.id,
    tenantId: tenant.id,
    clientId: clientIdOf(principal),
  });
  return jwt.token;
}

/** The client that made the call with this credential. */
function clientIdOf(principal: Exclude<Principal, { type: "operator" | "product" }>): string {
  const { credential } = principal;
  if (credential.type === "oauthAccessToken") return credential.applicationId;
  return credential.type === "session" ? SESSION_CLIENT_ID : principal.id;
}
