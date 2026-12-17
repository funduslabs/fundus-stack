import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Deletes every authenticator app of a user, pending and active, with
 * their recovery codes (foreign key with `on delete cascade`); returns
 * the ids of the deleted apps.
 */
export async function deleteMfaFactorsOfSubject(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<string[]> {
  const deleted = await transaction.database
    .delete(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
      ),
    )
    .returning({ id: identityMfaFactor.id });
  return deleted.map((factor) => factor.id);
}
