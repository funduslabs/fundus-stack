import { isUuid } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/**
 * Authenticates the JWT that `service-gateway` got by token exchange for a
 * call to a product or customer service (policy § 9.5 (2)): it must verify
 * as every service verifies one for that receiver (`aud` its slug) and the
 * tenant of the host, name no `act`, and its `sub` must be a user or
 * service account that may still act. Returns that principal, or
 * `undefined`. Only the admission of such a call reads it; the receiver
 * itself verifies it again.
 *
 * @param context - The request context, whose origin the JWT is verified against and which records the caller.
 * @param input - The tenant of the host, the presented JWT and the slug of the receiving service.
 * @returns The principal, or `undefined` when the JWT does not authenticate.
 */
export async function authenticateReceiverJwt(
  context: IRequestContext,
  input: { readonly tenant: ITenant; readonly token: string; readonly receiver: string },
): Promise<IPrincipal | undefined> {
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: input.receiver,
    tenantId: input.tenant.id,
    issuer: tenantIssuerOf(input.tenant),
    origin: context.url.origin,
  });
  if (claims === undefined || claims.act !== undefined || !isUuid(claims.sub)) return undefined;
  // While a demo is `closing`, no person and no account acts in it, whatever token it still has.
  if (input.tenant.phase === "closing") return undefined;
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
