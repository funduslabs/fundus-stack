import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { InsertInvitationInput } from "../interfaces/InsertInvitationInput.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Inserts a pending invitation into the transaction's tenant.
 */
export async function insertInvitation(
  transaction: TenantTransaction,
  input: InsertInvitationInput,
): Promise<Invitation> {
  const [invitation] = await transaction.database
    .insert(directoryInvitation)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (invitation === undefined) throw new Error("The invitation was not inserted.");
  return invitation;
}
