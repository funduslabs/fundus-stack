import { toHttpError } from "@fundusstack/server";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Session } from "../interfaces/Session.ts";
import type { UserSessionInput } from "../interfaces/UserSessionInput.ts";
import { findSession } from "../repositories/findSession.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one session of a user that has not ended. Needs
 * `user#view_credentials`, which the user itself and its admins have
 * (`403`); an unknown user, a session of someone else and one that ended
 * are `404`.
 */
export async function readUserSession(context: RequestContext, input: UserSessionInput): Promise<Session> {
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" }),
  );
  const session = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findSession(transaction, { sessionId: input.sessionId }),
  });
  const open =
    session !== undefined &&
    session.subjectId === input.userId &&
    session.revokedAt === null &&
    session.expiresAt > new Date();
  if (!open) throw toHttpError(notFoundError("The session"));
  return session;
}
