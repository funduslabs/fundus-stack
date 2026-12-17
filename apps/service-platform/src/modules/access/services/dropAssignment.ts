import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { DropAssignmentInput } from "../interfaces/DropAssignmentInput.ts";
import { toAssignmentRelationship } from "../mappers/toAssignmentRelationship.ts";
import { assignmentEventData } from "./assignmentEventData.ts";

/**
 * Deletes the SpiceDB relationship of a deleted assignment through the
 * outbox and emits `platform.role.unassigned` or `platform.permission.unassigned`.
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
    type: `platform.${assignment.kind}.unassigned`,
    actor: input.actor,
    data: assignmentEventData(assignment),
  });
}
