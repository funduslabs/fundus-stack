import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListModulesRequest } from "../interfaces/IListModulesRequest.ts";
import { toModuleResource } from "./toModuleResource.ts";
import { listModules } from "./listModules.ts";

/**
 * `GET /organization/modules`: the modules of the organization's user
 * interface in the order the host loads them.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listModulesHandler(
  context: IRequestContext,
  input: IListModulesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listModules(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((row) =>
        applySparseFieldsets({ resource: toModuleResource(row.module, row.position), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
