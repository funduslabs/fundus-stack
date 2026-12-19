import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRevokeGrantsCreatedUntilArgs } from "../interfaces/IRevokeGrantsCreatedUntilArgs.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Revokes the open grants of the transaction's tenant that were created up to
 * a moment; returns the ids of those it revoked.
 *
 * @param transaction - The transaction of the tenant whose grants are revoked.
 * @param input - The latest creation time to match and the reason recorded on each grant.
 * @returns The ids of the revoked grants.
 */
export async function revokeGrantsCreatedUntil(
  transaction: ITenantTransaction,
  input: IRevokeGrantsCreatedUntilArgs,
): Promise<string[]> {
  const rows = await transaction.database
    .update(oauthGrant)
    .set({ revokedAt: new Date(), revokedReason: input.reason })
    .where(
      and(
        eq(oauthGrant.tenantId, transaction.tenantId),
        isNull(oauthGrant.revokedAt),
        lte(oauthGrant.createdAt, input.createdUntil),
      ),
    )
    .returning({ id: oauthGrant.id });
  return rows.map((row) => row.id);
}
