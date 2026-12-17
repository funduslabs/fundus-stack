import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { StoreAssignmentInput } from "../interfaces/StoreAssignmentInput.ts";
import { toAssignmentRelationship } from "../mappers/toAssignmentRelationship.ts";
import { upsertAssignment } from "../repositories/upsertAssignment.ts";
import { assignmentEventData } from "./assignmentEventData.ts";

/**
 * Stores a checked assignment, or changes its `includeSubteams`, writes
 * its SpiceDB relationship (replacing the previous one) through the outbox
 * and emits `platform.role.assigned` or `platform.permission.assigned`. Nothing happens when
 * the subject already holds it with the same options.
 */
export async function storeAssignment(_context: RequestContext, input: StoreAssignmentInput): Promise<void> {
  const change = await upsertAssignment(input.transaction, {
    kind: input.kind,
    targetId: input.target.id,
    subject: input.subject,
    includeSubteams: input.target.includeSubteams,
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
