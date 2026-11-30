import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import {
  requestedIncludes,
  singleUserIncludes,
  toUserResource,
  userIncludesOf,
} from "../../directory/index.ts";
import { readMe } from "../services/readMe.ts";

/**
 * `GET /auth/me`: the calling user, with its teams, roles, permissions and
 * effective permissions as `include` asks.
 */
export const getMeHandler: OperationHandler<"getMe"> = async (context, input) => {
  const user = await readMe(context);
  const includes = await userIncludesOf(context, {
    users: [user],
    include: requestedIncludes(input.query.include, singleUserIncludes),
  });
  const resource = toUserResource(context, user);
  const relationships = includes.relationships.get(user.id);
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({
        resource:
          relationships === undefined
            ? resource
            : { ...resource, relationships: { ...resource.relationships, ...relationships } },
        fieldsets: parseFieldsets(input.query),
      }),
      included: includes.included,
    }),
  };
};
