import { and, eq, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RevokeGrantsInput } from "../interfaces/RevokeGrantsInput.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Revokes the open grants of a user, an application, both, or one grant;
 * returns the ids of those it revoked.
 */
export async function revokeGrantRows(
  transaction: TenantTransaction,
  input: RevokeGrantsInput,
): Promise<string[]> {
  const rows = await transaction.database
    .update(oauthGrant)
    .set({ revokedAt: input.at, revokedReason: input.reason })
    .where(
      and(
        eq(oauthGrant.tenantId, transaction.tenantId),
        isNull(oauthGrant.revokedAt),
        input.userId === undefined ? undefined : eq(oauthGrant.userId, input.userId),
        input.applicationId === undefined ? undefined : eq(oauthGrant.applicationId, input.applicationId),
        input.grantId === undefined ? undefined : eq(oauthGrant.id, input.grantId),
      ),
    )
    .returning({ id: oauthGrant.id });
  return rows.map((row) => row.id);
}
