import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toUserSessionResource } from "./toUserSessionResource.ts";
import { listUserSessions } from "./listUserSessions.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListUserSessionsRequest } from "../interfaces/ListUserSessionsRequest.ts";

/**
 * `GET /organization/users/{userId}/sessions`: a page of the user's sessions
 * that have not ended; `current` marks the caller's.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listUserSessionsHandler(
  context: RequestContext,
  input: ListUserSessionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listUserSessions(context, { userId: input.path.userId, query: input.query });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((session) =>
        applySparseFieldsets({ resource: toUserSessionResource(context, session), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
