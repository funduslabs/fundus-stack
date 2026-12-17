import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { requestedIncludes } from "../services/requestedIncludes.ts";
import { singleUserIncludes } from "../services/singleUserIncludes.ts";
import { userIncludesOf } from "../services/userIncludesOf.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { readMe } from "../services/readMe.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetMeRequest } from "../interfaces/GetMeRequest.ts";

/**
 * `GET /auth/me`: the calling user, with its teams, roles, permissions and
 * effective permissions as `include` asks.
 */
export async function getMeHandler(context: RequestContext, input: GetMeRequest): Promise<OperationResult> {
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
}
