import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Session } from "../interfaces/Session.ts";
import type { UserSessionInput } from "../interfaces/UserSessionInput.ts";
import { findSession } from "../repositories/findSession.ts";

/**
 * Reads one session of a user that has not ended. Needs
 * `user#view_credentials`, which the user itself and its admins have
 * (`403`); an unknown user, a session of someone else and one that ended
 * are `404`.
 */
export async function readUserSession(context: RequestContext, input: UserSessionInput): Promise<Session> {
  await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  const session = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findSession(transaction, { sessionId: input.sessionId }),
  });
  const open =
    session !== undefined &&
    session.subjectId === input.userId &&
    session.revokedAt === null &&
    session.expiresAt > new Date();
  if (!open) throw notFoundError("The session");
  return session;
}
