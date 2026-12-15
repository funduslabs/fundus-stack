import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateCustomerModuleRequest } from "../interfaces/UpdateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "../mappers/toCustomerModuleResource.ts";
import { updateCustomerModule } from "../services/updateCustomerModule.ts";

/**
 * `PATCH /organization/customer-modules/{id}`: changes the name, the
 * description, the URL or the status of a customer module.
 */
export async function updateCustomerModuleHandler(
  context: RequestContext,
  input: UpdateCustomerModuleRequest,
): Promise<OperationResult> {
  const customerModule = await updateCustomerModule(context, {
    customerModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toCustomerModuleResource(customerModule) });
}
