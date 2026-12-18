import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { toSessionCookie } from "./toSessionCookie.ts";
import { endCurrentSession } from "./endCurrentSession.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteCurrentSessionRequest } from "../interfaces/DeleteCurrentSessionRequest.ts";

/**
 * `DELETE /auth/sessions/current`: signs out and clears the session cookie.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session was not ended.
 */
export async function deleteCurrentSessionHandler(
  context: RequestContext,
  input: DeleteCurrentSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const realm = await endCurrentSession(context, { ifMatch: input.headers["if-match"] });
  if (!realm.isOk) return realm;
  return ok({
    status: 204,
    cookies: [toSessionCookie(context, { realm: realm.value, token: "", maxAgeMs: 0 })],
  });
}
