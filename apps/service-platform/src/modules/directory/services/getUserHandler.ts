import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { requestedIncludes } from "./requestedIncludes.ts";
import { singleUserIncludes } from "./singleUserIncludes.ts";
import { userIncludesOf } from "./userIncludesOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetUserRequest } from "../interfaces/GetUserRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * `GET /organization/users/{id}`: one user, with its teams, roles,
 * permissions and effective permissions as `include` asks.
 */
export async function getUserHandler(
  context: RequestContext,
  input: GetUserRequest,
): Promise<OperationResult> {
  const user = orThrowHttpError(
    await readPermittedUser(context, { userId: input.path.id, permission: "view" }),
  );
  const includes = await userIncludesOf(context, {
    users: [user],
    include: requestedIncludes(input.query.include, singleUserIncludes),
  });
  const relationships = includes.relationships.get(user.id);
  return createResourceResult({
    status: 200,
    resource: toUserResource(context, user),
    fieldsets: parseFieldsets(input.query),
    ...(relationships === undefined ? {} : { includedRelationships: relationships }),
    included: includes.included,
  });
}
