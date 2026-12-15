import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListCustomerModulesRequest } from "../interfaces/ListCustomerModulesRequest.ts";
import { toCustomerModuleResource } from "../mappers/toCustomerModuleResource.ts";
import { listCustomerModules } from "../services/listCustomerModules.ts";

/**
 * `GET /organization/customer-modules`: a page of the organization's customer modules.
 */
export async function listCustomerModulesHandler(
  context: RequestContext,
  input: ListCustomerModulesRequest,
): Promise<OperationResult> {
  const page = await listCustomerModules(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((customerModule) =>
        applySparseFieldsets({ resource: toCustomerModuleResource(customerModule), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
