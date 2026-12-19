import { and, eq, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRevokeGrantRowsArgs } from "../interfaces/IRevokeGrantRowsArgs.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Revokes the open grants of a user, an application, both, or one grant;
 * returns the ids of those it revoked.
 *
 * @param transaction - The transaction of the tenant the grants belong to.
 * @param input - The user, application or grant to match, the time and the reason of the revocation.
 * @returns The ids of the revoked grants.
 */
export async function revokeGrantRows(
  transaction: ITenantTransaction,
  input: IRevokeGrantRowsArgs,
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
