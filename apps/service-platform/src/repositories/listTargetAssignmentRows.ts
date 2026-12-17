import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { TargetAssignmentListQuery } from "../interfaces/TargetAssignmentListQuery.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/** The order of assignees: by kind and id, written `user:<id>`, the cursor value. */
const SUBJECT_KEY: SQL = sql`${accessAssignment.subjectType} || ':' || ${accessAssignment.subjectId}`;

/**
 * Reads the direct assignees of one role or permission in the order of
 * their kind and id, starting after the cursor (keyset pagination); all of
 * them without a limit.
 */
export async function listTargetAssignmentRows(
  transaction: TenantTransaction,
  input: TargetAssignmentListQuery,
): Promise<Assignment[]> {
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: SUBJECT_KEY,
            direction: field.direction,
            value: input.cursor?.[index],
          })),
        );
  const query = transaction.database
    .select()
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, input.kind),
        eq(accessAssignment.targetId, input.targetId),
        after,
      ),
    )
    .orderBy(...input.sort.map((field) => (field.direction === "ascending" ? asc : desc)(SUBJECT_KEY)));
  return input.limit === undefined ? query : query.limit(input.limit);
}
