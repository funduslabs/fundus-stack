import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { HolderInTransactionInput } from "../interfaces/HolderInTransactionInput.ts";
import { lockTeam } from "../repositories/lockTeam.ts";
import { lockUser } from "../repositories/lockUser.ts";

/**
 * Whether the user or team exists in the transaction's tenant; it stays
 * locked until the transaction ends, so its assignments change one at a time.
 */
export async function holderExists(
  _context: RequestContext,
  input: HolderInTransactionInput,
): Promise<boolean> {
  const { transaction, holder } = input;
  if (holder.type === "user") return (await lockUser(transaction, { userId: holder.id })) !== undefined;
  return (await lockTeam(transaction, { teamId: holder.id })) !== undefined;
}
