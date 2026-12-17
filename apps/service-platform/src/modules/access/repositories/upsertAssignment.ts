import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AssignmentChange } from "../interfaces/AssignmentChange.ts";
import type { UpsertAssignmentInput } from "../interfaces/UpsertAssignmentInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { assignmentKeyCondition } from "./assignmentKeyCondition.ts";

/**
 * Stores an assignment, or changes `includeSubteams` of an existing one.
 * `undefined` when the subject already held it with the same options.
 */
export async function upsertAssignment(
  transaction: TenantTransaction,
  input: UpsertAssignmentInput,
): Promise<AssignmentChange | undefined> {
  const key = assignmentKeyCondition(transaction, input);
  const [previous] = await transaction.database.select().from(accessAssignment).where(key).for("update");
  if (previous !== undefined && previous.includeSubteams === input.includeSubteams) return undefined;
  if (previous !== undefined) {
    const [assignment] = await transaction.database
      .update(accessAssignment)
      .set({ includeSubteams: input.includeSubteams, assignedAt: new Date() })
      .where(and(key, eq(accessAssignment.includeSubteams, previous.includeSubteams)))
      .returning();
    return assignment === undefined ? undefined : { assignment, previous };
  }
  const [assignment] = await transaction.database
    .insert(accessAssignment)
    .values({
      tenantId: transaction.tenantId,
      kind: input.kind,
      targetId: input.targetId,
      subjectType: input.subject.type,
      subjectId: input.subject.id,
      includeSubteams: input.includeSubteams,
    })
    .onConflictDoNothing()
    .returning();
  return assignment === undefined ? undefined : { assignment };
}
