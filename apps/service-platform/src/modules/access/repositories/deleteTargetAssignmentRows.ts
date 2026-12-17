import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { TargetAssignmentsInput } from "../../../interfaces/TargetAssignmentsInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes every assignment of one role or permission and returns them.
 */
export async function deleteTargetAssignmentRows(
  transaction: TenantTransaction,
  input: TargetAssignmentsInput,
): Promise<Assignment[]> {
  return transaction.database
    .delete(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, input.kind),
        eq(accessAssignment.targetId, input.targetId),
      ),
    )
    .returning();
}
