import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { toSessionCookie } from "./toSessionCookie.ts";
import { deleteUserSession } from "./deleteUserSession.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteUserSessionRequest } from "../interfaces/DeleteUserSessionRequest.ts";

/**
 * `DELETE /organization/users/{userId}/sessions/{id}`: revokes one
 * session; for the caller's own session the cookie is cleared, as at
 * sign-out.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session was not revoked.
 */
export async function deleteUserSessionHandler(
  context: RequestContext,
  input: DeleteUserSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteUserSession(context, {
    userId: input.path.userId,
    sessionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  if (!revoked.value.current) return ok({ status: 204 });
  return ok({
    status: 204,
    cookies: [toSessionCookie(context, { realm: revoked.value.realm, token: "", maxAgeMs: 0 })],
  });
}
