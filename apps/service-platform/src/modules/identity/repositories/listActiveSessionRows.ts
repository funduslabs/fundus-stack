import { and, eq, gt, isNull } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identitySession } from "../tables/identitySession.ts";
import { sessionSortColumns } from "./sessionSortColumns.ts";

/**
 * Reads the sessions of a user that are neither revoked nor expired, in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant or operator partition to look in.
 * @param input - The user, the sort order, the cursor and the page size.
 * @returns At most one page of sessions.
 */
export async function listActiveSessionRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<ISession[]> {
  const { after, orderBy } = sortConditionsOf(input, sessionSortColumns(), ["createdAt", "lastActiveAt"]);
  return transaction.database
    .select()
    .from(identitySession)
    .where(
      and(
        eq(identitySession.tenantId, transaction.tenantId),
        eq(identitySession.subjectId, input.subjectId),
        isNull(identitySession.revokedAt),
        gt(identitySession.expiresAt, new Date()),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
