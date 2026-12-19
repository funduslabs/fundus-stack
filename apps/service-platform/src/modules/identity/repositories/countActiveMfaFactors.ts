import { and, count, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Counts the active authenticator apps of a user or operator.
 *
 * @param transaction - The transaction of the tenant or operator partition to count in.
 * @param input - The user or operator whose apps are counted.
 * @returns The number of active apps, 0 when there are none.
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
