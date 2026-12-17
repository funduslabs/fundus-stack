import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { UpdateInvitationRowInput } from "../interfaces/UpdateInvitationRowInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Changes an invitation and returns it as stored.
 */
export async function updateInvitationRow(
  transaction: TenantTransaction,
  input: UpdateInvitationRowInput,
): Promise<Invitation> {
  const [invitation] = await transaction.database
    .update(directoryInvitation)
    .set(input.changes)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.id, input.invitationId),
      ),
    )
    .returning();
  if (invitation === undefined)
    throw new Error(`Invitation ${input.invitationId} was not found for the update.`);
  return invitation;
}
