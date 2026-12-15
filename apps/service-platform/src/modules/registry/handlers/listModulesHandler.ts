import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListModulesRequest } from "../interfaces/ListModulesRequest.ts";
import { toModuleResource } from "../mappers/toModuleResource.ts";
import { listModules } from "../services/listModules.ts";

/**
 * `GET /organization/modules`: the modules of the organization's user
 * interface in the order the host loads them.
 */
export async function listModulesHandler(
  context: RequestContext,
  input: ListModulesRequest,
): Promise<OperationResult> {
  const page = await listModules(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((row) =>
        applySparseFieldsets({ resource: toModuleResource(row.module, row.position), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
