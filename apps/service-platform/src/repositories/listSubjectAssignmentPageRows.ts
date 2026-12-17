import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { SubjectAssignmentListQuery } from "../interfaces/SubjectAssignmentListQuery.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/** The order of the roles or permissions of a subject: by id, the cursor value. */
const TARGET_KEY: SQL = sql`${accessAssignment.targetId}`;

/**
 * Reads the direct assignments of one kind of a subject in the order of
 * their target id, the cursor value, starting after the cursor (keyset
 * pagination); all of them without a limit.
 */
export async function listSubjectAssignmentPageRows(
  transaction: TenantTransaction,
  input: SubjectAssignmentListQuery,
): Promise<Assignment[]> {
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: TARGET_KEY,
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
        eq(accessAssignment.subjectType, input.subject.type),
        eq(accessAssignment.subjectId, input.subject.id),
        after,
      ),
    )
    .orderBy(...input.sort.map((field) => (field.direction === "ascending" ? asc : desc)(TARGET_KEY)));
  return input.limit === undefined ? query : query.limit(input.limit);
}
