import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListModulesRequest } from "../interfaces/IListModulesRequest.ts";
import { toModuleResource } from "./toModuleResource.ts";
import { listModules } from "./listModules.ts";

/**
 * `GET /organization/modules`: the modules of the organization's user
 * interface in the order the host loads them.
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
