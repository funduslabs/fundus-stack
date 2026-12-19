import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IOpenOfTenant } from "../interfaces/IOpenOfTenant.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Revokes the access tokens of the service accounts of the transaction's
 * tenant that were issued up to a moment.
 *
 * @param transaction - The transaction of the tenant; it records the revoked token hashes.
 * @param input - The latest issue time to match.
 */
export async function revokeServiceAccountTokensOfTenant(
  transaction: ITenantTransaction,
  input: IOpenOfTenant,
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
  transaction.recordRevokedCredentials(revoked.map((token) => token.tokenHash));
}
