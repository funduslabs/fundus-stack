import { and, eq, gt, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIsServiceAccountTokenOpenArgs } from "../interfaces/IIsServiceAccountTokenOpenArgs.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";
import { identityServiceAccountToken } from "../tables/identityServiceAccountToken.ts";

/**
 * Whether an access token of a service account exists in the transaction's
 * tenant and is neither revoked nor expired at the given time, with the
 * credential it was issued for.
 *
 * @param transaction - The transaction of the tenant the token was issued in.
 * @param input - The id of the token and the time of the check.
 * @returns Whether the token and its credential are still open.
 */
export async function isServiceAccountTokenOpen(
  transaction: ITenantTransaction,
  input: IIsServiceAccountTokenOpenArgs,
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
