import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { EraseRemovedOperatorsInput } from "../interfaces/EraseRemovedOperatorsInput.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRowsOfSubject } from "../repositories/deleteSignInRowsOfSubject.ts";
import { listOperatorSubjectIds } from "../repositories/listOperatorSubjectIds.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { pseudonymiseSessionRows } from "../repositories/pseudonymiseSessionRows.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Erases what the identity module knows about every operator that is no
 * longer configured, inside the caller's transaction in the operator
 * partition: its open sessions are revoked (`platform.session.revoked` with
 * the reason `operator_removed`), its authenticator apps with their recovery
 * codes and its sign-ins are deleted, and its sessions lose address, user
 * agent and IP address. An address that is added again enrols a new app.
 * Returns the ids of the operators it erased.
 */
export async function eraseRemovedOperators(input: EraseRemovedOperatorsInput): Promise<string[]> {
  const { transaction } = input;
  const known = await listOperatorSubjectIds(transaction);
  const removed = [...known].filter((id) => !input.retainedIds.has(id));
  const now = new Date();
  for (const subjectId of removed) {
    const sessions = await lockOpenSessionsOfSubject(transaction, { subjectId, createdUntil: now });
    for (const session of sessions) {
      await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: now } });
      await emitEvent(transaction, {
        type: "platform.session.revoked",
        actor: { type: "system" },
        data: { sessionId: session.id, reason: "operator_removed" },
      });
    }
    await deleteMfaFactorsOfSubject(transaction, { subjectId });
    await deleteSignInRowsOfSubject(transaction, { subjectId });
    await pseudonymiseSessionRows(transaction, { subjectId });
  }
  return removed;
}
