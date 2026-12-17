import type { OperationResult } from "@fundusstack/server";
import { toSessionCookie } from "../mappers/toSessionCookie.ts";
import { revokeUserSession } from "../services/revokeUserSession.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeUserSessionRequest } from "../interfaces/RevokeUserSessionRequest.ts";

/**
 * `DELETE /organization/users/{id}/sessions/{sessionId}`: revokes one
 * session; for the caller's own session the cookie is cleared, as at
 * sign-out.
 */
export async function revokeUserSessionHandler(
  context: RequestContext,
  input: RevokeUserSessionRequest,
): Promise<OperationResult> {
  const revoked = await revokeUserSession(context, {
    userId: input.path.id,
    sessionId: input.path.sessionId,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.current) return { status: 204 };
  return {
    status: 204,
    cookies: [toSessionCookie(context, { realm: revoked.realm, token: "", maxAgeMs: 0 })],
  };
}
