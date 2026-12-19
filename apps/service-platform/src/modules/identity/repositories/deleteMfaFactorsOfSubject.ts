import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Deletes every authenticator app of a user, pending and active, with
 * their recovery codes (foreign key with `on delete cascade`); returns
 * the ids of the deleted apps.
 */
export async function deleteMfaFactorsOfSubject(
  transaction: ITenantTransaction,
  input: ISubjectId,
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
