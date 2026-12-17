import { isUuid } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { verifyServiceJwt } from "../../../shared/signing/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { Principal } from "../../../interfaces/Principal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/**
 * Authenticates the JWT that `service-gateway` got by token exchange for a
 * call to a product or customer service (policy § 9.5 (2)): it must verify
 * as every service verifies one for that receiver (`aud` its slug) and the
 * tenant of the host, name no `act`, and its `sub` must be a user or
 * service account that may still act. Returns that principal, or
 * `undefined`. Only the admission of such a call reads it; the receiver
 * itself verifies it again.
 */
export async function authenticateReceiverJwt(
  context: RequestContext,
  input: { readonly tenant: Tenant; readonly token: string; readonly receiver: string },
): Promise<Principal | undefined> {
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: input.receiver,
    tenantId: input.tenant.id,
    issuer: tenantIssuerOf(context, input.tenant),
    origin: context.url.origin,
  });
  if (claims === undefined || claims.act !== undefined || !isUuid(claims.sub)) return undefined;
  context.identifyCaller(claims);
  const subject = {
    subjectId: claims.sub,
    credential: { type: "exchangedJwt" as const, tokenId: claims.jti },
  };
  return withTenantTransaction(context, {
    tenantId: input.tenant.id,
    work: async (transaction) =>
      (await activePrincipalOf(transaction, { ...subject, principalType: "user" })) ??
      activePrincipalOf(transaction, { ...subject, principalType: "service_account" }),
  });
}
