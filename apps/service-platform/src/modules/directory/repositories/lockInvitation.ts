import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitationId } from "../interfaces/IInvitationId.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds an invitation of the transaction's tenant and locks it until the
 * transaction ends.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The id of the invitation.
 * @returns The locked invitation, or `undefined` when the tenant has none with that id.
 */
export async function lockInvitation(
  transaction: ITenantTransaction,
  input: IInvitationId,
): Promise<IInvitation | undefined> {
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
