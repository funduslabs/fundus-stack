import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteUserSessions } from "./deleteUserSessions.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserSessionsRequest } from "../interfaces/IDeleteUserSessionsRequest.ts";

/**
 * `DELETE /organization/users/{userId}/sessions`: signs the user out
 * everywhere except in the caller's own session.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the sessions were not revoked.
 */
export async function deleteUserSessionsHandler(
  context: IRequestContext,
  input: IDeleteUserSessionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteUserSessions(context, { userId: input.path.userId });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
