import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IUserinfoClaims } from "../interfaces/IUserinfoClaims.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { userinfoClaimsOf } from "./userinfoClaimsOf.ts";
import { invalidTokenError } from "../../../errors/invalidTokenError.ts";

/**
 * OIDC UserInfo for the user of an access token whose grant has `openid`:
 * `sub` and `tenantId`, and the claims the granted scopes cover. Any other
 * token is `401` `invalid_token`.
 *
 * @param context - The request.
 * @returns The claims, or `401` `invalid_token`.
 */
export async function userinfoOf(context: IRequestContext): Promise<IResult<IUserinfoClaims, IRequestError>> {
  const principal = context.principal;
  if (
    principal?.type !== "user" ||
    principal.credential.type !== "oauthAccessToken" ||
    !principal.credential.claims.includes("openid")
  ) {
    return err(invalidTokenError("The access token is not from a grant with openid."));
  }
  const { claims } = principal.credential;
  const user = await withTenantTransaction(context, {
    tenantId: principal.tenantId,
    work: (transaction) => findUserById(transaction, { userId: principal.id }),
  });
  if (user === undefined) return err(invalidTokenError("The user no longer exists."));
  return ok({ sub: user.id, tenantId: principal.tenantId, ...userinfoClaimsOf({ user, claims }) });
}
