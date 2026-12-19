import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Lists the active authenticator apps of a user or operator, oldest first.
 */
export async function listActiveMfaFactors(
  transaction: ITenantTransaction,
  input: ISubjectId,
): Promise<IMfaFactor[]> {
  return transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
        eq(identityMfaFactor.status, "active"),
      ),
    )
    .orderBy(asc(identityMfaFactor.createdAt));
}
