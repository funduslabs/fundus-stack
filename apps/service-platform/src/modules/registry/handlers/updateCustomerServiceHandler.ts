import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateCustomerServiceRequest } from "../interfaces/UpdateCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { updateCustomerService } from "../services/updateCustomerService.ts";

/**
 * `PATCH /organization/customer-services/{id}`: changes the URL, the
 * certificate authority or the status of a customer service.
 */
export async function updateCustomerServiceHandler(
  context: RequestContext,
  input: UpdateCustomerServiceRequest,
): Promise<OperationResult> {
  const customerService = await updateCustomerService(context, {
    customerServiceId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toCustomerServiceResource(customerService) });
}
