import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { IStoreAssignmentArgs } from "../interfaces/IStoreAssignmentArgs.ts";
import { toAssignmentRelationship } from "./toAssignmentRelationship.ts";
import { upsertAssignment } from "../repositories/upsertAssignment.ts";
import { assignmentEventData } from "./assignmentEventData.ts";

/**
 * Stores a checked assignment, or changes its `shouldIncludeSubteams`, writes
 * its SpiceDB relationship (replacing the previous one) through the outbox
 * and emits `platform.role.assigned` or `platform.permission.assigned`. Nothing happens when
 * the subject already holds it with the same options.
 *
 * @param _context - The request context, unused.
 * @param input - The transaction, the kind, target and subject, the id of the `owner` role and the actor.
 */
export async function storeAssignment(_context: IRequestContext, input: IStoreAssignmentArgs): Promise<void> {
  const change = await upsertAssignment(input.transaction, {
    kind: input.kind,
    targetId: input.target.id,
    subject: input.subject,
    shouldIncludeSubteams: input.target.shouldIncludeSubteams,
  });
  if (change === undefined) return;
  const relationshipOf = (assignment: typeof change.assignment) =>
    toAssignmentRelationship({ assignment, ownerRoleId: input.ownerRoleId });
  await enqueueRelationshipWrite(input.transaction, {
    updates: [
      ...(change.previous === undefined
        ? []
        : [{ operation: "delete" as const, relationship: relationshipOf(change.previous) }]),
      { operation: "touch", relationship: relationshipOf(change.assignment) },
    ],
  });
  await emitEvent(input.transaction, {
    type: `platform.${input.kind}.assigned`,
    actor: input.actor,
    data: assignmentEventData(change.assignment),
  });
}
