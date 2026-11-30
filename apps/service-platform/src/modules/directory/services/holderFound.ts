import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { HolderInTransactionInput } from "../interfaces/HolderInTransactionInput.ts";
import { findServiceAccountById } from "../repositories/findServiceAccountById.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { findUserById } from "../repositories/findUserById.ts";

/**
 * Whether the user, team or service account exists in the transaction's
 * tenant, without locking it.
 */
export async function holderFound(
  _context: RequestContext,
  input: HolderInTransactionInput,
): Promise<boolean> {
  const { transaction, holder } = input;
  if (holder.type === "user") return (await findUserById(transaction, { userId: holder.id })) !== undefined;
  if (holder.type === "team") return (await findTeamById(transaction, { teamId: holder.id })) !== undefined;
  return (await findServiceAccountById(transaction, { serviceAccountId: holder.id })) !== undefined;
}
