import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IHolderInTransaction } from "../interfaces/IHolderInTransaction.ts";
import { lockServiceAccount } from "../../../repositories/lockServiceAccount.ts";
import { lockTeam } from "../repositories/lockTeam.ts";
import { lockUser } from "../repositories/lockUser.ts";

/**
 * Whether the user, team or service account exists in the transaction's tenant; it stays
 * locked until the transaction ends, so its assignments change one at a time. A deleted
 * (pseudonymised) user counts as missing.
 *
 * @param _context - The request; not used.
 * @param input - The transaction that holds the lock and the holder to look up.
 * @returns Whether the holder exists.
 */
export async function holderExists(_context: IRequestContext, input: IHolderInTransaction): Promise<boolean> {
  const { transaction, holder } = input;
  if (holder.type === "user") {
    const user = await lockUser(transaction, { userId: holder.id });
    return user !== undefined && user.deletedAt === null;
  }
  if (holder.type === "service_account") {
    return (await lockServiceAccount(transaction, { serviceAccountId: holder.id })) !== undefined;
  }
  return (await lockTeam(transaction, { teamId: holder.id })) !== undefined;
}
