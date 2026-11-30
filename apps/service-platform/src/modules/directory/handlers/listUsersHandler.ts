import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { listUsers } from "../services/listUsers.ts";
import { userIncludes } from "../services/userIncludes.ts";
import { userIncludesOf } from "../services/userIncludesOf.ts";

/**
 * `GET /organization/users`: a page of the users the principal may see,
 * with their teams, roles and permissions as `include` asks.
 */
export const listUsersHandler: OperationHandler<"listUsers"> = async (context, input) => {
  const include = parseInclude({ value: input.query.include, allowed: userIncludes });
  const page = await listUsers(context, input.query);
  const includes = await userIncludesOf(context, { users: page.rows, include });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((user) => {
        const resource = toUserResource(context, user);
        const relationships = includes.relationships.get(user.id);
        return applySparseFieldsets({
          resource:
            relationships === undefined
              ? resource
              : { ...resource, relationships: { ...resource.relationships, ...relationships } },
          fieldsets,
        });
      }),
      url: context.url,
      included: includes.included,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
