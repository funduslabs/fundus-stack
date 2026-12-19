import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds the owner invitation of an operator, the newest one that is
 * pending or expired (`invitedBy` is `null` and it gives the owner role),
 * and locks it until the transaction ends. `undefined` when the owner
 * accepted it or it was revoked.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The id of the tenant's owner role, which the invitation must give.
 * @returns The locked owner invitation, or `undefined`.
 */
export async function findOwnerInvitation(
  transaction: ITenantTransaction,
  input: { readonly ownerRoleId: string },
): Promise<IInvitation | undefined> {
  const invitations = await transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        isNull(directoryInvitation.invitedBy),
        inArray(directoryInvitation.status, ["pending", "expired"]),
      ),
    )
    .orderBy(desc(directoryInvitation.createdAt))
    .for("update");
  return invitations.find((invitation) => invitation.roles.includes(input.ownerRoleId));
}
