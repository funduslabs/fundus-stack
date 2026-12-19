import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ISubjectId } from "../interfaces/ISubjectId.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/**
 * Lists the active authenticator apps of a user or operator, oldest first.
 *
 * @param transaction - The transaction of the tenant or operator partition to look in.
 * @param input - The user or operator whose apps are listed.
 * @returns The active apps, empty when there are none.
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
