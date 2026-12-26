import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IInsertInvitationArgs } from "../interfaces/IInsertInvitationArgs.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Inserts a pending invitation into the transaction's tenant.
 *
 * @param transaction - The transaction of the inviting tenant.
 * @param input - The columns of the new invitation, without the tenant.
 * @returns The inserted invitation, or an internal error when no row came back.
 */
export async function insertInvitation(
  transaction: ITenantTransaction,
  input: IInsertInvitationArgs,
): Promise<IResult<IInvitation, IRequestError>> {
  const [invitation] = await transaction.database
    .insert(directoryInvitation)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (invitation === undefined) return err(internalError("The invitation was not inserted."));
  return ok(invitation);
}
