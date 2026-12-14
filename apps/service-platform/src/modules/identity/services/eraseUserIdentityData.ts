import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { FormerUserInput } from "../interfaces/FormerUserInput.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRows } from "../repositories/deleteSignInRows.ts";
import { pseudonymiseSessionRows } from "../repositories/pseudonymiseSessionRows.ts";
import { pseudonymiseTokenRows } from "../repositories/pseudonymiseTokenRows.ts";

/**
 * Erases what the identity module knows about a user being deleted, inside
 * the caller's transaction: authenticator apps with their recovery codes
 * and sign-ins are deleted; sessions and token names are pseudonymised.
 */
export async function eraseUserIdentityData(
  transaction: TenantTransaction,
  input: FormerUserInput,
): Promise<void> {
  await deleteMfaFactorsOfSubject(transaction, { subjectId: input.userId });
  await deleteSignInRows(transaction, input);
  await pseudonymiseSessionRows(transaction, { subjectId: input.userId });
  await pseudonymiseTokenRows(transaction, { subjectId: input.userId });
}
