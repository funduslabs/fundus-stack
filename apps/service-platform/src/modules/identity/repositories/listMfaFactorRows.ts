import { and, eq, sql, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { ISubjectListQuery } from "../interfaces/ISubjectListQuery.ts";
import { identityMfaFactor } from "../tables/identityMfaFactor.ts";

/** The sort expressions of authenticator apps: creation time in milliseconds, then the id. */
function mfaFactorColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identityMfaFactor.createdAt})`,
    id: sql`${identityMfaFactor.id}::text`,
  };
}

/**
 * Reads the authenticator apps of a user, pending and active, in the sort
 * order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant or operator partition to look in.
 * @param input - The user, the sort order, the cursor and the page size.
 * @returns At most one page of authenticator apps.
 */
export async function listMfaFactorRows(
  transaction: ITenantTransaction,
  input: ISubjectListQuery,
): Promise<IMfaFactor[]> {
  const { after, orderBy } = sortConditionsOf(input, mfaFactorColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(identityMfaFactor)
    .where(
      and(
        eq(identityMfaFactor.tenantId, transaction.tenantId),
        eq(identityMfaFactor.subjectId, input.subjectId),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
