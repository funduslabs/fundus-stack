import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { TransactionInput } from "../../../interfaces/TransactionInput.ts";
import { deleteNonPersonAssignmentRows } from "../repositories/deleteNonPersonAssignmentRows.ts";
import { assignmentEventData } from "./assignmentEventData.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/** The actor of the events of what the platform takes away at its start. */
const START_ACTOR = { type: "system" } as const;

/**
 * Takes the people-only permissions from the service accounts and teams of
 * the transaction's tenant that were given them directly before they became
 * people-only, with `platform.permission.unassigned` events. Their
 * relationships are gone already: the registry deletes them before it
 * writes a schema whose relations no longer accept such subjects.
 */
export async function dropNonPersonAssignments(
  context: ApplicationContext,
  input: TransactionInput,
): Promise<void> {
  const assignments = await deleteNonPersonAssignmentRows(input.transaction, {
    permissionIds: peopleOnlyPermissionIds(useProductRegistry()),
  });
  for (const assignment of assignments) {
    await emitEvent(input.transaction, {
      type: "platform.permission.unassigned",
      actor: START_ACTOR,
      data: assignmentEventData(assignment),
    });
  }
}
