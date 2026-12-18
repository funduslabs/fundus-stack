import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { InsertInvitationInput } from "../interfaces/InsertInvitationInput.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Inserts a pending invitation into the transaction's tenant.
 */
export async function insertInvitation(
  transaction: TenantTransaction,
  input: InsertInvitationInput,
): Promise<IResult<Invitation, IRequestError>> {
  const [invitation] = await transaction.database
    .insert(directoryInvitation)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (invitation === undefined) return err(internalError("The invitation was not inserted."));
  return ok(invitation);
}
