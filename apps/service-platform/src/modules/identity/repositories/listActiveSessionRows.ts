import { and, asc, desc, eq, gt, isNull, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Session } from "../interfaces/Session.ts";
import type { SessionSortField } from "../interfaces/SessionSortField.ts";
import type { SubjectListQuery } from "../interfaces/SubjectListQuery.ts";
import { identitySession } from "../tables/identitySession.ts";
import { sessionSortColumns } from "./sessionSortColumns.ts";

/**
 * Reads the sessions of a user that are neither revoked nor expired, in the
 * sort order, starting after the cursor (keyset pagination).
 */
export async function listActiveSessionRows(
  transaction: TenantTransaction,
  input: SubjectListQuery,
): Promise<Session[]> {
  const columns = input.sort.map((field) => sessionSortColumns[field.field as SessionSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value: field.field === "id" ? input.cursor?.[index] : sql`${input.cursor?.[index]}::timestamptz`,
          })),
        );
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
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}
