import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { listUsers } from "../services/listUsers.ts";

/**
 * `GET /organization/users`: a page of the users the principal may see.
 * `include` is accepted; teams, roles and permissions follow with the
 * modules that own them.
 */
export const listUsersHandler: OperationHandler<"listUsers"> = async (context, input) => {
  const page = await listUsers(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((user) =>
        applySparseFieldsets({ resource: toUserResource(context, user), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
