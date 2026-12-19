import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IFindInvitationByTokenHashArgs } from "../interfaces/IFindInvitationByTokenHashArgs.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * Finds an invitation of the transaction's tenant by the hash of its token
 * and locks it until the transaction ends, so it is accepted only once.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The hash of the token from the invitation link.
 * @returns The locked invitation, or `undefined` when no invitation has that token.
 */
export async function findInvitationByTokenHash(
  transaction: ITenantTransaction,
  input: IFindInvitationByTokenHashArgs,
): Promise<IInvitation | undefined> {
  const [invitation] = await transaction.database
    .select()
    .from(directoryInvitation)
    .where(
      and(
        eq(directoryInvitation.tenantId, transaction.tenantId),
        eq(directoryInvitation.tokenHash, input.tokenHash),
      ),
    )
    .limit(1)
    .for("update");
  return invitation;
}
