import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IAssignmentKey } from "../interfaces/IAssignmentKey.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { assignmentKeyCondition } from "./assignmentKeyCondition.ts";

/**
 * Deletes one assignment and returns it; `undefined` when the subject did
 * not hold it.
 */
export async function deleteAssignment(
  transaction: ITenantTransaction,
  input: IAssignmentKey,
): Promise<IAssignment | undefined> {
  const [row] = await transaction.database
    .delete(accessAssignment)
    .where(assignmentKeyCondition(transaction, input))
    .returning();
  return row;
}
