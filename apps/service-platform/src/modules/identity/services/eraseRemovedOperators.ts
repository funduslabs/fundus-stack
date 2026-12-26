import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEraseRemovedOperatorsArgs } from "../interfaces/IEraseRemovedOperatorsArgs.ts";
import { deleteMfaFactorsOfSubject } from "../repositories/deleteMfaFactorsOfSubject.ts";
import { deleteSignInRowsOfSubject } from "../repositories/deleteSignInRowsOfSubject.ts";
import { listOperatorSubjectIds } from "../repositories/listOperatorSubjectIds.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { pseudonymiseSessionRows } from "../repositories/pseudonymiseSessionRows.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { sql } from "drizzle-orm";
import { deleteMailsOfOtherOperators } from "../../../repositories/deleteMailsOfOtherOperators.ts";

/**
 * Erases what the identity module knows about every operator that is no
 * longer configured, inside the caller's transaction in the operator
 * partition: its open sessions are revoked (`platform.session.revoked` with
 * the reason `operator_removed`), its authenticator apps with their recovery
 * codes, its sign-ins and its waiting mails are deleted, and its sessions
 * lose address, user agent and IP address. An address that is added again enrols a new app.
 * Returns the ids of the operators it erased.
 *
 * @param input - The transaction of the operator partition and the configured operator ids.
 * @returns The ids of the erased operators, or why one could not be erased.
 */
export async function eraseRemovedOperators(
  input: IEraseRemovedOperatorsArgs,
): Promise<IResult<string[], IRequestError>> {
  const { transaction } = input;
  const known = await listOperatorSubjectIds(transaction);
  const removed = [...known].filter((id) => !input.retainedIds.has(id));
  for (const subjectId of removed) {
    const revoked = await revokeOperatorSessions(transaction, subjectId);
    if (!revoked.isOk) return revoked;
    await deleteMfaFactorsOfSubject(transaction, { subjectId });
    await deleteSignInRowsOfSubject(transaction, { subjectId });
    await pseudonymiseSessionRows(transaction, { subjectId });
  }
  await deleteMailsOfOtherOperators(transaction, input.retainedIds);
  return ok(removed);
}

/** Revokes the open sessions of a removed operator (`operator_removed`). */
async function revokeOperatorSessions(
  transaction: ITenantTransaction,
  subjectId: string,
): Promise<IResult<void, IRequestError>> {
  const now = new Date();
  const sessions = await lockOpenSessionsOfSubject(transaction, { subjectId, createdUntil: sql`now()` });
  for (const session of sessions) {
    const revoked = await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: now } });
    if (!revoked.isOk) return revoked;
    await emitEvent(transaction, {
      type: "platform.session.revoked",
      actor: { type: "system" },
      data: { sessionId: session.id, reason: "operator_removed" },
    });
  }
  return ok(undefined);
}
