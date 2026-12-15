import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListLocalModulesRequest } from "../interfaces/ListLocalModulesRequest.ts";
import { toLocalModuleResource } from "../mappers/toLocalModuleResource.ts";
import { listLocalModules } from "../services/listLocalModules.ts";

/**
 * `GET /auth/local-modules`: a page of the organization's local modules.
 */
export async function listLocalModulesHandler(
  context: RequestContext,
  input: ListLocalModulesRequest,
): Promise<OperationResult> {
  const page = await listLocalModules(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((localModule) =>
        applySparseFieldsets({ resource: toLocalModuleResource(localModule), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
