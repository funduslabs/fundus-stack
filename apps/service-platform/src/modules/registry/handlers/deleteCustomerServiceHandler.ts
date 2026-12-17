import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteCustomerServiceRequest } from "../interfaces/DeleteCustomerServiceRequest.ts";
import { deleteCustomerService } from "../services/deleteCustomerService.ts";

/**
 * `DELETE /organization/customer-services/{id}`: removes a customer service.
 */
export async function deleteCustomerServiceHandler(
  context: RequestContext,
  input: DeleteCustomerServiceRequest,
): Promise<OperationResult> {
  await deleteCustomerService(context, {
    customerServiceId: input.path.id,
    ifMatch: input.headers["if-match"],
    access: input.access,
  });
  return { status: 204 };
}
