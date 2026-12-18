import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toUserSessionResource } from "./toUserSessionResource.ts";
import { readUserSession } from "./readUserSession.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetUserSessionRequest } from "../interfaces/GetUserSessionRequest.ts";

/**
 * `GET /organization/users/{userId}/sessions/{id}`: one session of a user that has not ended, with its `ETag`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session cannot be read.
 */
export async function getUserSessionHandler(
  context: RequestContext,
  input: GetUserSessionRequest,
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
