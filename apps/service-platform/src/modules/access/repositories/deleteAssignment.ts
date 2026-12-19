import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IAssignmentKey } from "../interfaces/IAssignmentKey.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { assignmentKeyCondition } from "./assignmentKeyCondition.ts";

/**
 * Deletes one assignment and returns it; `undefined` when the subject did
 * not hold it.
 *
 * @param transaction - The transaction of the tenant that holds the assignment.
 * @param input - The kind, target and subject that identify the assignment.
 * @returns The deleted assignment, or `undefined` when there was none.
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
