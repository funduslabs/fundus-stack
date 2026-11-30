import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toSessionCookie } from "../mappers/toSessionCookie.ts";
import { revokeUserSession } from "../services/revokeUserSession.ts";

/**
 * `DELETE /organization/users/{id}/sessions/{sessionId}`: revokes one
 * session; for the caller's own session the cookie is cleared, as at
 * sign-out.
 */
export const revokeUserSessionHandler: OperationHandler<"revokeUserSession"> = async (context, input) => {
  const revoked = await revokeUserSession(context, {
    userId: input.path.id,
    sessionId: input.path.sessionId,
  });
  if (!revoked.current) return { status: 204 };
  return {
    status: 204,
    cookies: [toSessionCookie(context, { realm: revoked.realm, token: "", maxAgeMs: 0 })],
  };
};
