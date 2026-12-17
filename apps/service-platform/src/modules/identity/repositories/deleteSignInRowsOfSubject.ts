import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes every sign-in of a user or operator, by the subject it names.
 */
export async function deleteSignInRowsOfSubject(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<void> {
  await transaction.database
    .delete(identitySignIn)
    .where(
      and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.subjectId, input.subjectId)),
    );
}
