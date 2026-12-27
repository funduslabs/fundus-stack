import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListLocalModulesRequest } from "../interfaces/IListLocalModulesRequest.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { listLocalModules } from "./listLocalModules.ts";

/**
 * `GET /auth/local-modules`: a page of the organization's local modules.
 *
 * @param context - The request's context: the calling user, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listLocalModulesHandler(
  context: IRequestContext,
  input: IListLocalModulesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listLocalModules(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((localModule) =>
        applySparseFieldsets({ resource: toLocalModuleResource(localModule), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
