import { and, eq, sql, type SQL } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignmentKey } from "../interfaces/IAssignmentKey.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * The condition that selects one assignment of the transaction's tenant.
 * `and` of these conditions is never empty; the `false` fallback only
 * satisfies its type.
 */
export function assignmentKeyCondition(transaction: ITenantTransaction, input: IAssignmentKey): SQL {
  return (
    and(
      eq(accessAssignment.tenantId, transaction.tenantId),
      eq(accessAssignment.kind, input.kind),
      eq(accessAssignment.targetId, input.targetId),
      eq(accessAssignment.subjectType, input.subject.type),
      eq(accessAssignment.subjectId, input.subject.id),
    ) ?? sql`false`
  );
}
