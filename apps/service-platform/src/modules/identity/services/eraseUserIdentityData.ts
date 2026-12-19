import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFormerUser } from "../interfaces/IFormerUser.ts";
import { deleteExternalIdentityRows } from "../repositories/deleteExternalIdentityRows.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRows } from "../repositories/deleteSignInRows.ts";
import { pseudonymiseSessionRows } from "../repositories/pseudonymiseSessionRows.ts";

/**
 * Erases what the identity module knows about a user being deleted, inside
 * the caller's transaction: authenticator apps with their recovery codes,
 * sign-ins and the links to accounts at identity providers are deleted;
 * sessions are pseudonymised.
 *
 * @param transaction - The caller's tenant transaction the data is erased in.
 * @param input - The id and address of the user being deleted.
 */
export async function eraseUserIdentityData(
  transaction: ITenantTransaction,
  input: IFormerUser,
): Promise<void> {
  await deleteMfaFactorsOfSubject(transaction, { subjectId: input.userId });
  await deleteSignInRows(transaction, input);
  await deleteExternalIdentityRows(transaction, input);
  await pseudonymiseSessionRows(transaction, { subjectId: input.userId });
}
