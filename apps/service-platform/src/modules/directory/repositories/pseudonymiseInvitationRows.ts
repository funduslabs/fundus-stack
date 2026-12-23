import { and, eq, or, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { deletedAddressOf } from "../../../services/deletedAddressOf.ts";
import type { IPseudonymiseInvitationRowsArgs } from "../interfaces/IPseudonymiseInvitationRowsArgs.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Replaces the address of every invitation of a deleted user: the one it
 * accepted, and earlier ones to its address. One still pending is revoked.
 *
 * @param transaction - The transaction of the user's tenant.
 * @param input - The id of the user and the address it had until now.
 * @returns The ids of the invitations.
 */
export async function pseudonymiseInvitationRows(
  transaction: ITenantTransaction,
  input: IPseudonymiseInvitationRowsArgs,
): Promise<string[]> {
  const pending = sql`${directoryInvitation.status} = 'pending'`;
  const rows = await transaction.database
    .update(directoryInvitation)
    .set({
      email: deletedAddressOf(input.userId),
      status: sql`case when ${pending} then 'revoked' else ${directoryInvitation.status} end`,
      revokedAt: sql`case when ${pending} then now() else ${directoryInvitation.revokedAt} end`,
    })
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        or(eq(directoryInvitation.userId, input.userId), eq(directoryInvitation.email, input.email)),
      ),
    )
    .returning({ id: directoryInvitation.id });
  return rows.map((row) => row.id);
}
