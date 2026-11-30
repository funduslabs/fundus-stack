import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toUserSessionResource } from "../mappers/toUserSessionResource.ts";
import { listUserSessions } from "../services/listUserSessions.ts";

/**
 * `GET /organization/users/{id}/sessions`: a page of the user's sessions
 * that have not ended; `current` marks the caller's.
 */
export const listUserSessionsHandler: OperationHandler<"listUserSessions"> = async (context, input) => {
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
};
