import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMarkInvitationAcceptedArgs } from "../interfaces/IMarkInvitationAcceptedArgs.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Marks an invitation accepted by the user it created.
 *
 * @param transaction - The transaction of the invitation's tenant.
 * @param input - The id of the invitation, the id of the new user and the time of acceptance.
 */
export async function markInvitationAccepted(
  transaction: ITenantTransaction,
  input: IMarkInvitationAcceptedArgs,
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
