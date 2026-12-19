import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { IAuthenticateServiceAccountTokenArgs } from "../../../interfaces/IAuthenticateServiceAccountTokenArgs.ts";
import type { IServiceAccountPrincipal } from "../../../interfaces/IServiceAccountPrincipal.ts";
import { findActiveServiceAccountToken } from "../repositories/findActiveServiceAccountToken.ts";

/**
 * Authenticates the opaque access token (`fcat_…`) of a service account on
 * a tenant host: it must be a token of that tenant (one of another tenant
 * is not found) for the receiver of the request, neither revoked nor
 * expired, issued for a credential that is not revoked, and its service
 * account must still be active (not suspended, expired or deleted).
 * Returns the service account, or `undefined`.
 *
 * @param context - The request context the tenant transaction is opened with.
 * @param input - The tenant of the host, the presented token and the receiver it must be for.
 * @returns The service account principal, or `undefined` when the token does not authenticate.
 */
export function authenticateServiceAccountToken(
  context: IRequestContext,
  input: IAuthenticateServiceAccountTokenArgs,
): Promise<IServiceAccountPrincipal | undefined> {
  return withTenantTransaction(context, {
    tenantId: input.tenant.id,
    work: async (transaction) => {
      const at = new Date();
      const token = await findActiveServiceAccountToken(transaction, {
        tokenHash: hashToken(input.token),
        audience: input.audience,
        at,
      });
      if (token === undefined) return undefined;
      const account = await findServiceAccountById(transaction, { serviceAccountId: token.serviceAccountId });
      if (account === undefined || serviceAccountStatusOf(account, at) !== "active") return undefined;
      return {
        type: "service_account",
        id: account.id,
        tenantId: input.tenant.id,
        credential: { type: "serviceAccountToken", tokenId: token.id, audience: token.audience },
      };
    },
  });
}
