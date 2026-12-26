import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { toKnownBrowserCookie } from "./toKnownBrowserCookie.ts";
import { toSessionCookie } from "./toSessionCookie.ts";
import { deleteUserSession } from "./deleteUserSession.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserSessionRequest } from "../interfaces/IDeleteUserSessionRequest.ts";

/**
 * `DELETE /organization/users/{userId}/sessions/{id}`: revokes one
 * session; for the caller's own session the cookies are cleared, as at
 * sign-out.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session was not revoked.
 */
export async function deleteUserSessionHandler(
  context: IRequestContext,
  input: IDeleteUserSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteUserSession(context, {
    userId: input.path.userId,
    sessionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  if (!revoked.value.isCurrent) return ok({ status: 204 });
  return ok({
    status: 204,
    cookies: [
      toSessionCookie(context, { realm: revoked.value.realm, token: "", maxAgeMs: 0 }),
      toKnownBrowserCookie({ value: "", maxAgeMs: 0 }),
    ],
  });
}
