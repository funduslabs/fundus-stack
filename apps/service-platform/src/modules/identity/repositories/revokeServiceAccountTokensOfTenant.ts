import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenOfTenantInput } from "../interfaces/OpenOfTenantInput.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Revokes the access tokens of the service accounts of the transaction's
 * tenant that were issued up to a moment.
 */
export async function revokeServiceAccountTokensOfTenant(
  transaction: TenantTransaction,
  input: OpenOfTenantInput,
): Promise<void> {
  const revoked = await transaction.database
    .update(identityServiceAccountToken)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(identityServiceAccountToken.tenantId, transaction.tenantId),
        isNull(identityServiceAccountToken.revokedAt),
        lte(identityServiceAccountToken.createdAt, input.createdUntil),
      ),
    )
    .returning({ tokenHash: identityServiceAccountToken.tokenHash });
  transaction.revokedCredentialHashes.push(...revoked.map((token) => token.tokenHash));
}
