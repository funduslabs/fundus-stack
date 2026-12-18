import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteUserSessions } from "./deleteUserSessions.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteUserSessionsRequest } from "../interfaces/DeleteUserSessionsRequest.ts";

/**
 * `DELETE /organization/users/{userId}/sessions`: signs the user out
 * everywhere except in the caller's own session.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the sessions were not revoked.
 */
export async function deleteUserSessionsHandler(
  context: RequestContext,
  input: DeleteUserSessionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteUserSessions(context, { userId: input.path.userId });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
