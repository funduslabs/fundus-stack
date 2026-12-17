import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MarkInvitationAcceptedInput } from "../interfaces/MarkInvitationAcceptedInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Marks an invitation accepted by the user it created.
 */
export async function markInvitationAccepted(
  transaction: TenantTransaction,
  input: MarkInvitationAcceptedInput,
): Promise<void> {
  await transaction.database
    .update(directoryInvitation)
    .set({ status: "accepted", userId: input.userId, acceptedAt: input.at })
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.id, input.invitationId),
      ),
    );
}
