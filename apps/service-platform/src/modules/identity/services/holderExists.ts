import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findServiceAccountById, findUserById } from "../../directory/index.ts";
import type { TokenHolderInTransactionInput } from "../interfaces/TokenHolderInTransactionInput.ts";

/**
 * Whether the user or service account a token is for exists in the
 * transaction's tenant.
 */
export async function holderExists(
  _context: RequestContext,
  input: TokenHolderInTransactionInput,
): Promise<boolean> {
  const { transaction, holder } = input;
  if (holder.type === "user") return (await findUserById(transaction, { userId: holder.id })) !== undefined;
  return (await findServiceAccountById(transaction, { serviceAccountId: holder.id })) !== undefined;
}
