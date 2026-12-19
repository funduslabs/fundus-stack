import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes every sign-in of a user or operator, by the subject it names.
 *
 * @param transaction - The transaction of the tenant or operator partition the subject belongs to.
 * @param input - The user or operator whose sign-ins are deleted.
 */
export async function deleteSignInRowsOfSubject(
  transaction: ITenantTransaction,
  input: ISubjectId,
): Promise<void> {
  await transaction.database
    .delete(identitySignIn)
    .where(
      and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.subjectId, input.subjectId)),
    );
}
