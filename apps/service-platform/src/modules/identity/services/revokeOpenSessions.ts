import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRevokeOpenSessionsArgs } from "../interfaces/IRevokeOpenSessionsArgs.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { sql } from "drizzle-orm";

/**
 * Revokes every session of a user that has not ended yet, except the one
 * to keep, and emits one `platform.session.revoked` per session.
 *
 * @param _context - The context of the application.
 * @param input - The transaction, the user, the session to keep, the reason and the actor.
 * @returns Nothing, or why a session could not be revoked.
 */
export async function revokeOpenSessions(
  _context: IWorkContext,
  input: IRevokeOpenSessionsArgs,
): Promise<IResult<void, IRequestError>> {
  const now = new Date();
  const sessions = await lockOpenSessionsOfSubject(input.transaction, {
    subjectId: input.userId,
    createdUntil: sql`now()`,
  });
  const revocable = sessions.filter(
    (session) => session.expiresAt > now && session.id !== input.keepSessionId,
  );
  for (const session of revocable) {
    const revoked = await updateSession(input.transaction, {
      sessionId: session.id,
      changes: { revokedAt: now },
    });
    if (!revoked.isOk) return revoked;
    await emitEvent(input.transaction, {
      type: "platform.session.revoked",
      actor: input.actor,
      data: { sessionId: session.id, reason: input.reason },
    });
  }
  return ok(undefined);
}
