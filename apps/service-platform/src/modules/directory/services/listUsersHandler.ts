import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  parseInclude,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserResource } from "../../../services/toUserResource.ts";
import { listUsers } from "./listUsers.ts";
import { USER_INCLUDES } from "./USER_INCLUDES.ts";
import { userIncludesOf } from "./userIncludesOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListUsersRequest } from "../interfaces/IListUsersRequest.ts";

/**
 * `GET /organization/users`: a page of the users the principal may see,
 * with their teams, roles and permissions as `include` asks.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The filter, sort, page, `include` and `fields` parameters.
 * @returns The `200` answer with the page, or why the query was refused.
 */
export async function listUsersHandler(
  context: IRequestContext,
  input: IListUsersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: USER_INCLUDES });
  if (!include.isOk) return include;
  const page = await listUsers(context, input.query);
  if (!page.isOk) return page;
  const { rows, nextCursor, previousCursor, total } = page.value;
  const includes = await userIncludesOf(context, { users: rows, include: include.value });
  if (!includes.isOk) return includes;
  const { relationships, included } = includes.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: rows.map((user) => {
        const resource = toUserResource(context, user);
        const linkage = relationships.get(user.id);
        return applySparseFieldsets({
          resource:
            linkage === undefined
              ? resource
              : { ...resource, relationships: { ...resource.relationships, ...linkage } },
          fieldsets,
        });
      }),
      url: context.url,
      included,
      total,
      ...(nextCursor === undefined ? {} : { nextCursor }),
      ...(previousCursor === undefined ? {} : { previousCursor }),
    }),
  });
}
