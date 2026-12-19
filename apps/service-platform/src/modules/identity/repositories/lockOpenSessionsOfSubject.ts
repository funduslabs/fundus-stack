import { and, eq, isNull, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILockOpenSessionsOfSubjectArgs } from "../interfaces/ILockOpenSessionsOfSubjectArgs.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the sessions of a user or operator that are not revoked and were
 * created up to a moment, and locks them until the transaction ends.
 *
 * @param transaction - The transaction of the tenant or operator partition that holds the locks.
 * @param input - The user or operator and the latest creation time to match.
 * @returns The open sessions, expired ones included, empty when there are none.
 */
export async function lockOpenSessionsOfSubject(
  transaction: ITenantTransaction,
  input: ILockOpenSessionsOfSubjectArgs,
): Promise<ISession[]> {
  return transaction.database
    .select()
    .from(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        eq(identitySession.subjectId, input.subjectId),
        isNull(identitySession.revokedAt),
        lte(identitySession.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}
