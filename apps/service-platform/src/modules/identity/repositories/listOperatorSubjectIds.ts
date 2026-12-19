import { and, eq, isNotNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";
import { identitySession } from "../tables/identitySession.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * The ids of the operators that have a session, an authenticator app (with
 * its recovery codes) or a sign-in in the operator partition of the
 * transaction.
 *
 * @param transaction - The transaction of the operator partition to look in.
 * @returns The distinct ids of those operators.
 */
export async function listOperatorSubjectIds(transaction: ITenantTransaction): Promise<Set<string>> {
  const { database, tenantId } = transaction;
  const [sessions, factors, signIns] = await Promise.all([
    database
      .selectDistinct({ subjectId: identitySession.subjectId })
      .from(identitySession)
      .where(eq(identitySession.tenantId, tenantId)),
    database
      .selectDistinct({ subjectId: identityMfaFactor.subjectId })
      .from(identityMfaFactor)
      .where(eq(identityMfaFactor.tenantId, tenantId)),
    database
      .selectDistinct({ subjectId: identitySignIn.subjectId })
      .from(identitySignIn)
      .where(and(eq(identitySignIn.tenantId, tenantId), isNotNull(identitySignIn.subjectId))),
  ]);
  const ids = [...sessions, ...factors, ...signIns].flatMap((row) =>
    row.subjectId === null ? [] : [row.subjectId],
  );
  return new Set(ids);
}
