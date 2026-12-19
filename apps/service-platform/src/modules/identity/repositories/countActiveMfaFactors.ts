import { and, count, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Counts the active authenticator apps of a user or operator.
 */
export async function countActiveMfaFactors(
  transaction: ITenantTransaction,
  input: ISubjectId,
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
