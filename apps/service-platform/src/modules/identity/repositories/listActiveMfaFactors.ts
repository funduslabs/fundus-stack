import { and, asc, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MfaFactor } from "../interfaces/MfaFactor.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Lists the active authenticator apps of a user or operator, oldest first.
 */
export async function listActiveMfaFactors(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<MfaFactor[]> {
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
