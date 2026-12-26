import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserSessionResource } from "./toUserSessionResource.ts";
import { readUserSession } from "./readUserSession.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetUserSessionRequest } from "../interfaces/IGetUserSessionRequest.ts";

/**
 * `GET /organization/users/{userId}/sessions/{id}`: one session of a user that has not ended, with its `ETag`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session cannot be read.
 */
export async function getUserSessionHandler(
  context: IRequestContext,
  input: IGetUserSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const found = await readUserSession(context, { userId: input.path.userId, sessionId: input.path.id });
  if (!found.isOk) return found;
  return ok(
    createResourceResult({
      status: 200,
      resource: toUserSessionResource(context, found.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
