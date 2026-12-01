import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { revokeUserSessions } from "../services/revokeUserSessions.ts";

/**
 * `DELETE /organization/users/{id}/sessions`: signs the user out
 * everywhere except in the caller's own session.
 */
export const revokeUserSessionsHandler: OperationHandler<"revokeUserSessions"> = async (context, input) => {
  await revokeUserSessions(context, { userId: input.path.id });
  return { status: 204 };
};
