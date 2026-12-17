import { and, eq, or, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { deletedAddressOf } from "../../../shared/deletedAddressOf.ts";
import type { FormerUserInput } from "../interfaces/FormerUserInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Replaces the address of every invitation of a deleted user: the one it
 * accepted, and earlier ones to its address. One still pending is revoked.
 */
export async function pseudonymiseInvitationRows(
  transaction: TenantTransaction,
  input: FormerUserInput,
): Promise<void> {
  const pending = sql`${directoryInvitation.status} = 'pending'`;
  await transaction.database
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
    );
}
