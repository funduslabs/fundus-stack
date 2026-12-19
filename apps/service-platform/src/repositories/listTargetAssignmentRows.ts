import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "./keysetCondition.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { ITargetAssignmentListQuery } from "../interfaces/ITargetAssignmentListQuery.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/** The order of assignees: by kind and id, written `user:<id>`, the cursor value. */
function subjectKey(): SQL {
  return sql`${accessAssignment.subjectType} || ':' || ${accessAssignment.subjectId}`;
}

/**
 * Reads the direct assignees of one role or permission in the order of
 * their kind and id, starting after the cursor (keyset pagination); all of
 * them without a limit.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The role or permission, the kind, the sort, and the cursor and limit of the page.
 * @returns The assignments of the page.
 */
export async function listTargetAssignmentRows(
  transaction: ITenantTransaction,
  input: ITargetAssignmentListQuery,
): Promise<IAssignment[]> {
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: subjectKey(),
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
    .orderBy(...input.sort.map((field) => (field.direction === "ascending" ? asc : desc)(subjectKey())));
  return input.limit === undefined ? query : query.limit(input.limit);
}
