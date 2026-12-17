import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds an invitation of the transaction's tenant and locks it until the
 * transaction ends.
 */
export async function lockInvitation(
  transaction: TenantTransaction,
  input: InvitationIdInput,
): Promise<Invitation | undefined> {
  const [invitation] = await transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.id, input.invitationId),
      ),
    )
    .limit(1)
    .for("update");
  return invitation;
}
