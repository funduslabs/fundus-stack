import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IUpdateInvitationRowArgs } from "../interfaces/IUpdateInvitationRowArgs.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Changes an invitation and returns it as stored.
 *
 * @param transaction - The transaction of the invitation's tenant.
 * @param input - The id of the invitation and the columns to change.
 * @returns The updated invitation, or an internal error when it does not exist.
 */
export async function updateInvitationRow(
  transaction: ITenantTransaction,
  input: IUpdateInvitationRowArgs,
): Promise<IResult<IInvitation, IRequestError>> {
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
