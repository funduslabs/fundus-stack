import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds the owner invitation of an operator, the newest one that is
 * pending or expired (`invitedBy` is `null` and it gives the owner role),
 * and locks it until the transaction ends. `undefined` when the owner
 * accepted it or it was revoked.
 */
export async function findOwnerInvitation(
  transaction: TenantTransaction,
  input: { readonly ownerRoleId: string },
): Promise<Invitation | undefined> {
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
