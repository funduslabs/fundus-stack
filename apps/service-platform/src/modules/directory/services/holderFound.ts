import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IHolderInTransaction } from "../interfaces/IHolderInTransaction.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { findUserById } from "../../../repositories/findUserById.ts";

/**
 * Whether the user, team or service account exists in the transaction's
 * tenant, without locking it. A deleted (pseudonymised) user counts as missing.
 *
 * @param _context - The request; not used.
 * @param input - The transaction to read in and the holder to look up.
 * @returns Whether the holder exists.
 */
export async function holderFound(_context: IRequestContext, input: IHolderInTransaction): Promise<boolean> {
  const { transaction, holder } = input;
  if (holder.type === "user") {
    const user = await findUserById(transaction, { userId: holder.id });
    return user !== undefined && user.deletedAt === null;
  }
  if (holder.type === "team") return (await findTeamById(transaction, { teamId: holder.id })) !== undefined;
  return (await findServiceAccountById(transaction, { serviceAccountId: holder.id })) !== undefined;
}
