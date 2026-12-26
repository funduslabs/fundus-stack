import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { requestedIncludes } from "./requestedIncludes.ts";
import { SINGLE_USER_INCLUDES } from "./SINGLE_USER_INCLUDES.ts";
import { userIncludesOf } from "./userIncludesOf.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { readMe } from "./readMe.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetMeRequest } from "../interfaces/IGetMeRequest.ts";

/**
 * `GET /auth/me`: the calling user, with its teams, roles, permissions and
 * effective permissions as `include` asks.
 *
 * @param context - The request, whose caller is the user returned.
 * @param input - The `include` and `fields` parameters.
 * @returns The `200` answer with the user, or why it cannot be read.
 */
export async function getMeHandler(
  context: IRequestContext,
  input: IGetMeRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await readMe(context);
  if (!user.isOk) return user;
  const includes = await userIncludesOf(context, {
    users: [user.value],
    include: requestedIncludes(input.query.include, SINGLE_USER_INCLUDES),
  });
  if (!includes.isOk) return includes;
  const resource = toUserResource(context, user.value);
  const relationships = includes.value.relationships.get(user.value.id);
  return ok({
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({
        resource:
          relationships === undefined
            ? resource
            : { ...resource, relationships: { ...resource.relationships, ...relationships } },
        fieldsets: parseFieldsets(input.query),
      }),
      included: includes.value.included,
    }),
  });
}
