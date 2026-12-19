import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitationId } from "../interfaces/IInvitationId.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds an invitation of the transaction's tenant by id.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the invitation.
 * @returns The invitation, or `undefined` when the tenant has none with that id.
 */
export async function findInvitationById(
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
    .limit(1);
  return invitation;
}
