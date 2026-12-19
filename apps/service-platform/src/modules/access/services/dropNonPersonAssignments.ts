import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";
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
 *
 * @param input - The transaction of the tenant whose assignments are deleted and whose events are written.
 */
export async function dropNonPersonAssignments(input: ITransaction): Promise<void> {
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
