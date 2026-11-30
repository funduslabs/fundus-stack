import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { readUser } from "../services/readUser.ts";
import { requestedIncludes } from "../services/requestedIncludes.ts";
import { singleUserIncludes } from "../services/singleUserIncludes.ts";
import { userIncludesOf } from "../services/userIncludesOf.ts";

/**
 * `GET /organization/users/{id}`: one user, with its teams, roles,
 * permissions and effective permissions as `include` asks.
 */
export const getUserHandler: OperationHandler<"getUser"> = async (context, input) => {
  const user = await readUser(context, { userId: input.path.id });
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
};
