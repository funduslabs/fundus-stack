import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RevokeGrantsCreatedUntilInput } from "../interfaces/RevokeGrantsCreatedUntilInput.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Revokes the open grants of the transaction's tenant that were created up to
 * a moment; returns the ids of those it revoked.
 */
export async function revokeGrantsCreatedUntil(
  transaction: TenantTransaction,
  input: RevokeGrantsCreatedUntilInput,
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
