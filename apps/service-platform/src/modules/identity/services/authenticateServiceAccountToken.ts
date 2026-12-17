import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { AuthenticateServiceAccountTokenInput } from "../../../interfaces/AuthenticateServiceAccountTokenInput.ts";
import type { ServiceAccountPrincipal } from "../../../interfaces/ServiceAccountPrincipal.ts";
import { findActiveServiceAccountToken } from "../repositories/findActiveServiceAccountToken.ts";

/**
 * Authenticates the opaque access token (`fcat_…`) of a service account on
 * a tenant host: it must be a token of that tenant (one of another tenant
 * is not found) for the receiver of the request, neither revoked nor
 * expired, issued for a credential that is not revoked, and its service
 * account must still be active (not suspended, expired or deleted).
 * Returns the service account, or `undefined`.
 */
export function authenticateServiceAccountToken(
  context: RequestContext,
  input: AuthenticateServiceAccountTokenInput,
): Promise<ServiceAccountPrincipal | undefined> {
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
