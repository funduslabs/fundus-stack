import { and, eq, gt, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenServiceAccountTokenInput } from "../interfaces/OpenServiceAccountTokenInput.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Whether an access token of a service account exists in the transaction's
 * tenant and is neither revoked nor expired at the given time, with the
 * credential it was issued for.
 */
export async function isServiceAccountTokenOpen(
  transaction: TenantTransaction,
  input: OpenServiceAccountTokenInput,
): Promise<boolean> {
  const [row] = await transaction.database
    .select({ id: identityServiceAccountToken.id })
    .from(identityServiceAccountToken)
    .innerJoin(
      identityServiceAccountCredential,
      and(
        eq(identityServiceAccountCredential.tenantId, identityServiceAccountToken.tenantId),
        eq(identityServiceAccountCredential.id, identityServiceAccountToken.credentialId),
      ),
    )
    .where(
      and(
        eq(identityServiceAccountToken.tenantId, transaction.tenantId),
        eq(identityServiceAccountToken.id, input.tokenId),
        isNull(identityServiceAccountToken.revokedAt),
        gt(identityServiceAccountToken.expiresAt, input.at),
        isNull(identityServiceAccountCredential.revokedAt),
      ),
    )
    .limit(1);
  return row !== undefined;
}
