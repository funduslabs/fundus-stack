import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateCustomerModuleRequest } from "../interfaces/IUpdateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { updateCustomerModule } from "./updateCustomerModule.ts";

/**
 * `PATCH /organization/customer-modules/{id}`: changes the name, the
 * description, the URL or the status of a customer module.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the module's id, the update document and its `If-Match`.
 * @returns The `200` with the module as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateCustomerModuleHandler(
  context: IRequestContext,
  input: IUpdateCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerModule = await updateCustomerModule(context, {
    customerModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!customerModule.isOk) return customerModule;
  return ok(createResourceResult({ status: 200, resource: toCustomerModuleResource(customerModule.value) }));
}
