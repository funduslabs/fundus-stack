import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { IReadUserSessionArgs } from "../interfaces/IReadUserSessionArgs.ts";
import { findSession } from "../repositories/findSession.ts";

/**
 * Reads one session of a user that has not ended. Needs
 * `user#view_credentials`, which the user itself and its admins have
 * (`403`); an unknown user, a session of someone else and one that ended
 * are `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the session.
 * @returns The session, or why it cannot be read.
 */
export async function readUserSession(
  context: IRequestContext,
  input: IReadUserSessionArgs,
): Promise<IResult<ISession, IRequestError>> {
  const user = await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  if (!user.isOk) return user;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const session = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSession(transaction, { sessionId: input.sessionId }),
  });
  const isOpen =
    session !== undefined &&
    session.subjectId === input.userId &&
    session.revokedAt === null &&
    session.expiresAt > new Date();
  if (!isOpen) return err(notFoundError("The session"));
  return ok(session);
}
