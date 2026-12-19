import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";
import type { IAuthenticateOAuthAccessTokenArgs } from "../../../interfaces/IAuthenticateOAuthAccessTokenArgs.ts";
import { toGrantPrincipal } from "./toGrantPrincipal.ts";
import { findActiveAccessToken } from "../repositories/findActiveAccessToken.ts";

/**
 * Authenticates an OAuth access token (`foat_…`) on a tenant host: a token
 * of that tenant, neither expired nor revoked, of a grant that is not
 * revoked, of an application that is not blocked, of an active user.
 * Returns the user with the token as credential, or `undefined`.
 *
 * @param context - The request context the tenant transaction is opened with.
 * @param input - The tenant of the host and the presented token.
 * @returns The user principal, or `undefined` when the token does not authenticate.
 */
export function authenticateOAuthAccessToken(
  context: IRequestContext,
  input: IAuthenticateOAuthAccessTokenArgs,
): Promise<IUserPrincipal | undefined> {
  return withTenantTransaction(context, {
    tenantId: input.tenant.id,
    work: async (transaction) => {
      const found = await findActiveAccessToken(transaction, { hash: hashToken(input.token) });
      if (found === undefined) return undefined;
      const user = await findUserById(transaction, { userId: found.grant.userId });
      if (user?.status !== "active") return undefined;
      return toGrantPrincipal({ grant: found.grant, tokenId: found.token.id, email: user.email });
    },
  });
}
