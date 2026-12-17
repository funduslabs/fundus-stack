import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { OpenSessionsInput } from "../interfaces/OpenSessionsInput.ts";
import type { Session } from "../interfaces/Session.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Finds the sessions of a user or operator that are not revoked and were
 * created up to a moment, and locks them until the transaction ends.
 */
export async function lockOpenSessionsOfSubject(
  transaction: TenantTransaction,
  input: OpenSessionsInput,
): Promise<Session[]> {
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
