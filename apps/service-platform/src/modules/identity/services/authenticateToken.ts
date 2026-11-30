import { hashToken } from "../../../shared/crypto/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthenticateTokenInput } from "../interfaces/AuthenticateTokenInput.ts";
import type { Principal } from "../interfaces/Principal.ts";
import { findActiveTokenByHash } from "../repositories/findActiveTokenByHash.ts";
import { updateToken } from "../repositories/updateToken.ts";
import { tokenPrincipalOf } from "./tokenPrincipalOf.ts";

/**
 * Authenticates a bearer token on a tenant host: it must be a token of
 * that tenant (one of another tenant is not found), neither revoked nor
 * expired, and its user or service account must still be active. Records
 * `lastUsedAt` at most once per `durations.tokenActivity`. Returns the
 * principal, or `undefined`.
 */
export function authenticateToken(
  context: RequestContext,
  input: AuthenticateTokenInput,
): Promise<Principal | undefined> {
  return withTenantTransaction(context, {
    tenantId: input.tenant.id,
    work: async (transaction) => {
      const at = new Date();
      const token = await findActiveTokenByHash(transaction, { tokenHash: hashToken(input.token), at });
      if (token === undefined) return undefined;
      const principal = await tokenPrincipalOf(context, { transaction, token });
      if (principal === undefined) return undefined;
      const lastUsedAt = token.lastUsedAt?.getTime() ?? Number.NEGATIVE_INFINITY;
      if (at.getTime() - lastUsedAt >= context.config.durations.tokenActivity) {
        await updateToken(transaction, { tokenId: token.id, changes: { lastUsedAt: at } });
      }
      return principal;
    },
  });
}
