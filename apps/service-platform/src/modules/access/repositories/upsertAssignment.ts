import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignmentChange } from "../interfaces/IAssignmentChange.ts";
import type { IUpsertAssignmentArgs } from "../interfaces/IUpsertAssignmentArgs.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { assignmentKeyCondition } from "./assignmentKeyCondition.ts";

/**
 * Stores an assignment, or changes `shouldIncludeSubteams` of an existing one.
 * `undefined` when the subject already held it with the same options.
 *
 * @param transaction - The transaction of the tenant that holds the assignment and the row lock.
 * @param input - The kind, target and subject of the assignment and its `shouldIncludeSubteams`.
 * @returns The stored assignment with the one it replaced, or `undefined` when nothing changed.
 */
export async function upsertAssignment(
  transaction: ITenantTransaction,
  input: IUpsertAssignmentArgs,
): Promise<IAssignmentChange | undefined> {
  const key = assignmentKeyCondition(transaction, input);
  const [previous] = await transaction.database.select().from(accessAssignment).where(key).for("update");
  if (previous !== undefined && previous.shouldIncludeSubteams === input.shouldIncludeSubteams)
    return undefined;
  if (previous !== undefined) {
    const [assignment] = await transaction.database
      .update(accessAssignment)
      .set({ shouldIncludeSubteams: input.shouldIncludeSubteams, assignedAt: new Date() })
      .where(and(key, eq(accessAssignment.shouldIncludeSubteams, previous.shouldIncludeSubteams)))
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
      shouldIncludeSubteams: input.shouldIncludeSubteams,
    })
    .onConflictDoNothing()
    .returning();
  return assignment === undefined ? undefined : { assignment };
}
