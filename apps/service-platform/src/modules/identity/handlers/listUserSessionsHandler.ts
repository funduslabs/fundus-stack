import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toUserSessionResource } from "../mappers/toUserSessionResource.ts";
import { listUserSessions } from "../services/listUserSessions.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserSessionsRequest } from "../interfaces/ListUserSessionsRequest.ts";

/**
 * `GET /organization/users/{id}/sessions`: a page of the user's sessions
 * that have not ended; `current` marks the caller's.
 */
export async function listUserSessionsHandler(
  context: RequestContext,
  input: ListUserSessionsRequest,
): Promise<OperationResult> {
  const page = await listUserSessions(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((session) =>
        applySparseFieldsets({ resource: toUserSessionResource(context, session), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
