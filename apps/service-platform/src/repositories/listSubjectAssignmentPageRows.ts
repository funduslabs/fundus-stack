import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "./keysetCondition.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { ISubjectAssignmentListQuery } from "../interfaces/ISubjectAssignmentListQuery.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/** The order of the roles or permissions of a subject: by id, the cursor value. */
function targetKey(): SQL {
  return sql`${accessAssignment.targetId}`;
}

/**
 * Reads the direct assignments of one kind of a subject in the order of
 * their target id, the cursor value, starting after the cursor (keyset
 * pagination); all of them without a limit.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The subject, the kind, the sort, and the cursor and limit of the page.
 * @returns The assignments of the page.
 */
export async function listSubjectAssignmentPageRows(
  transaction: ITenantTransaction,
  input: ISubjectAssignmentListQuery,
): Promise<IAssignment[]> {
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: targetKey(),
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
    .orderBy(...input.sort.map((field) => (field.direction === "ascending" ? asc : desc)(targetKey())));
  return input.limit === undefined ? query : query.limit(input.limit);
}
