import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { UpdateInvitationRowInput } from "../interfaces/UpdateInvitationRowInput.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Changes an invitation and returns it as stored.
 */
export async function updateInvitationRow(
  transaction: TenantTransaction,
  input: UpdateInvitationRowInput,
): Promise<IResult<Invitation, IRequestError>> {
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
    return err(internalError(`Invitation ${input.invitationId} was not found for the update.`));
  return ok(invitation);
}
