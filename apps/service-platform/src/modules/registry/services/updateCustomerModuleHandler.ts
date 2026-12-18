import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateCustomerModuleRequest } from "../interfaces/UpdateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { updateCustomerModule } from "./updateCustomerModule.ts";

/**
 * `PATCH /organization/customer-modules/{id}`: changes the name, the
 * description, the URL or the status of a customer module.
 */
export async function updateCustomerModuleHandler(
  context: RequestContext,
  input: UpdateCustomerModuleRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const customerModule = await updateCustomerModule(context, {
    customerModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!customerModule.isOk) return customerModule;
  return ok(createResourceResult({ status: 200, resource: toCustomerModuleResource(customerModule.value) }));
}
