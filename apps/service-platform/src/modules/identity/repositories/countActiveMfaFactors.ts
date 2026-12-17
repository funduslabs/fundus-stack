import { and, count, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubjectIdInput } from "../interfaces/SubjectIdInput.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Counts the active authenticator apps of a user or operator.
 */
export async function countActiveMfaFactors(
  transaction: TenantTransaction,
  input: SubjectIdInput,
): Promise<number> {
  const [row] = await transaction.database
    .select({ value: count() })
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
        eq(identityMfaFactor.status, "active"),
      ),
    );
  return row?.value ?? 0;
}
