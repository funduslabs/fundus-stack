import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { DropAssignmentInput } from "../interfaces/DropAssignmentInput.ts";
import { toAssignmentRelationship } from "../mappers/toAssignmentRelationship.ts";
import { assignmentEventData } from "./assignmentEventData.ts";

/**
 * Deletes the SpiceDB relationship of a deleted assignment through the
 * outbox and emits `role.unassigned` or `permission.unassigned`.
 */
export async function dropAssignment(_context: RequestContext, input: DropAssignmentInput): Promise<void> {
  const { assignment } = input;
  await enqueueRelationshipWrite(input.transaction, {
    updates: [
      {
        operation: "delete",
        relationship: toAssignmentRelationship({ assignment, ownerRoleId: input.ownerRoleId }),
      },
    ],
  });
  await emitEvent(input.transaction, {
    type: `${assignment.kind}.unassigned`,
    actor: input.actor,
    data: assignmentEventData(assignment),
  });
}
