import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import type { UserPrincipal } from "../../../interfaces/UserPrincipal.ts";
import type { AuthenticateAccessTokenInput } from "../../../interfaces/AuthenticateAccessTokenInput.ts";
import { toGrantPrincipal } from "../mappers/toGrantPrincipal.ts";
import { findActiveAccessToken } from "../repositories/findActiveAccessToken.ts";

/**
 * Authenticates an OAuth access token (`foat_…`) on a tenant host: a token
 * of that tenant, neither expired nor revoked, of a grant that is not
 * revoked, of an application that is not blocked, of an active user.
 * Returns the user with the token as credential, or `undefined`.
 */
export function authenticateOAuthAccessToken(
  context: RequestContext,
  input: AuthenticateAccessTokenInput,
): Promise<UserPrincipal | undefined> {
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
