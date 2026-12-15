import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteCustomerModuleRequest } from "../interfaces/DeleteCustomerModuleRequest.ts";
import { deleteCustomerModule } from "../services/deleteCustomerModule.ts";

/**
 * `DELETE /organization/customer-modules/{id}`: removes a customer module.
 */
export async function deleteCustomerModuleHandler(
  context: RequestContext,
  input: DeleteCustomerModuleRequest,
): Promise<OperationResult> {
  await deleteCustomerModule(context, {
    customerModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}
