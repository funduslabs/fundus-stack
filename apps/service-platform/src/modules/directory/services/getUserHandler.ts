import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserResource } from "../../../services/toUserResource.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { requestedIncludes } from "./requestedIncludes.ts";
import { SINGLE_USER_INCLUDES } from "./SINGLE_USER_INCLUDES.ts";
import { userIncludesOf } from "./userIncludesOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetUserRequest } from "../interfaces/IGetUserRequest.ts";

/**
 * `GET /organization/users/{id}`: one user, with its teams, roles,
 * permissions and effective permissions as `include` asks.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the user and the `include` and `fields` parameters.
 * @returns The `200` answer with the user, or why it cannot be read.
 */
export async function getUserHandler(
  context: IRequestContext,
  input: IGetUserRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await readPermittedUser(context, { userId: input.path.id, permission: "view" });
  if (!user.isOk) return user;
  const includes = await userIncludesOf(context, {
    users: [user.value],
    include: requestedIncludes(input.query.include, SINGLE_USER_INCLUDES),
  });
  if (!includes.isOk) return includes;
  const relationships = includes.value.relationships.get(user.value.id);
  return ok(
    createResourceResult({
      status: 200,
      resource: toUserResource(context, user.value),
      fieldsets: parseFieldsets(input.query),
      ...(relationships === undefined ? {} : { includedRelationships: relationships }),
      included: includes.value.included,
    }),
  );
}
