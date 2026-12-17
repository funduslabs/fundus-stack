import { and, eq, type SQL } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AssignmentKeyInput } from "../interfaces/AssignmentKeyInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * The condition that selects one assignment of the transaction's tenant.
 */
export function assignmentKeyCondition(transaction: TenantTransaction, input: AssignmentKeyInput): SQL {
  return and(
    eq(accessAssignment.tenantId, transaction.tenantId),
    eq(accessAssignment.kind, input.kind),
    eq(accessAssignment.targetId, input.targetId),
    eq(accessAssignment.subjectType, input.subject.type),
    eq(accessAssignment.subjectId, input.subject.id),
  ) as SQL;
}
