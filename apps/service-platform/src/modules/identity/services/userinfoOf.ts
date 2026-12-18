import { toHttpError } from "@fundusstack/server";
import type { UserinfoClaims } from "../interfaces/UserinfoClaims.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { userinfoClaimsOf } from "./userinfoClaimsOf.ts";
import { invalidTokenError } from "../../../errors/invalidTokenError.ts";

/**
 * OIDC UserInfo for the user of an access token whose grant has `openid`:
 * `sub` and `tenantId`, and the claims the granted scopes cover. Any other
 * token is `401` `invalid_token`.
 */
export async function userinfoOf(context: RequestContext): Promise<UserinfoClaims> {
  const principal = context.principal;
  if (
    principal?.type !== "user" ||
    principal.credential.type !== "oauthAccessToken" ||
    !principal.credential.claims.includes("openid")
  ) {
    throw toHttpError(invalidTokenError("The access token is not from a grant with openid."));
  }
  const { claims } = principal.credential;
  const user = await withTenantTransaction(context, {
    tenantId: principal.tenantId,
    work: (transaction) => findUserById(transaction, { userId: principal.id }),
  });
  if (user === undefined) throw toHttpError(invalidTokenError("The user no longer exists."));
  return { sub: user.id, tenantId: principal.tenantId, ...userinfoClaimsOf({ user, claims }) };
}
