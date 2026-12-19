import { and, eq, inArray, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRevokeServiceAccountTokensArgs } from "../interfaces/IRevokeServiceAccountTokensArgs.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Revokes the access tokens that were issued for the credentials, at once.
 */
export async function revokeServiceAccountTokens(
  transaction: ITenantTransaction,
  input: IRevokeServiceAccountTokensArgs,
): Promise<void> {
  if (input.credentialIds.length === 0) return;
  const revoked = await transaction.database
    .update(identityServiceAccountToken)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(identityServiceAccountToken.tenantId, transaction.tenantId),
        inArray(identityServiceAccountToken.credentialId, [...input.credentialIds]),
        isNull(identityServiceAccountToken.revokedAt),
      ),
    )
    .returning({ tokenHash: identityServiceAccountToken.tokenHash });
  transaction.revokedCredentialHashes.push(...revoked.map((token) => token.tokenHash));
}
