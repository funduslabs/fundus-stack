import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IDeleteTargetAssignmentRowsArgs } from "../../../interfaces/IDeleteTargetAssignmentRowsArgs.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";

/**
 * Deletes every assignment of one role or permission and returns them.
 */
export async function deleteTargetAssignmentRows(
  transaction: ITenantTransaction,
  input: IDeleteTargetAssignmentRowsArgs,
): Promise<IAssignment[]> {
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
