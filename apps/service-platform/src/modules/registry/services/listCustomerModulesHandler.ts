import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListCustomerModulesRequest } from "../interfaces/IListCustomerModulesRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { listCustomerModules } from "./listCustomerModules.ts";

/**
 * `GET /organization/customer-modules`: a page of the organization's customer modules.
 */
export async function listCustomerModulesHandler(
  context: IRequestContext,
  input: IListCustomerModulesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listCustomerModules(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((customerModule) =>
        applySparseFieldsets({ resource: toCustomerModuleResource(customerModule), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
