import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { toSessionCookie } from "./toSessionCookie.ts";
import { revokeUserSession } from "./revokeUserSession.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeUserSessionRequest } from "../interfaces/RevokeUserSessionRequest.ts";

/**
 * `DELETE /organization/users/{id}/sessions/{sessionId}`: revokes one
 * session; for the caller's own session the cookie is cleared, as at
 * sign-out.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session was not revoked.
 */
export async function revokeUserSessionHandler(
  context: RequestContext,
  input: RevokeUserSessionRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const revoked = await revokeUserSession(context, {
    userId: input.path.id,
    sessionId: input.path.sessionId,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  if (!revoked.value.current) return ok({ status: 204 });
  return ok({
    status: 204,
    cookies: [toSessionCookie(context, { realm: revoked.value.realm, token: "", maxAgeMs: 0 })],
  });
}
