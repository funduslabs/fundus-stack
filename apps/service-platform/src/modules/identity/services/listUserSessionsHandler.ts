import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserSessionResource } from "./toUserSessionResource.ts";
import { listUserSessions } from "./listUserSessions.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListUserSessionsRequest } from "../interfaces/IListUserSessionsRequest.ts";

/**
 * `GET /organization/users/{userId}/sessions`: a page of the user's sessions
 * that have not ended; `isCurrent` marks the caller's.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listUserSessionsHandler(
  context: IRequestContext,
  input: IListUserSessionsRequest,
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
