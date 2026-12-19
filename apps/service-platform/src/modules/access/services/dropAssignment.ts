import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { IDropAssignmentArgs } from "../interfaces/IDropAssignmentArgs.ts";
import { toAssignmentRelationship } from "./toAssignmentRelationship.ts";
import { assignmentEventData } from "./assignmentEventData.ts";

/**
 * Deletes the SpiceDB relationship of a deleted assignment through the
 * outbox and emits `platform.role.unassigned` or `platform.permission.unassigned`.
 *
 * @param _context - The request context, unused.
 * @param input - The transaction, the deleted assignment, the id of the `owner` role and the actor of the event.
 */
export async function dropAssignment(_context: IRequestContext, input: IDropAssignmentArgs): Promise<void> {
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
