import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateCustomerModuleRequest } from "../interfaces/IUpdateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { updateCustomerModule } from "./updateCustomerModule.ts";

/**
 * `PATCH /organization/customer-modules/{id}`: changes the name, the
 * description, the URL or the status of a customer module.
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
