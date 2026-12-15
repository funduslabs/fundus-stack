import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetCustomerServiceRequest } from "../interfaces/GetCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { readCustomerService } from "../services/readCustomerService.ts";

/**
 * `GET /organization/customer-services/{id}`: one customer service.
 */
export async function getCustomerServiceHandler(
  context: RequestContext,
  input: GetCustomerServiceRequest,
): Promise<OperationResult> {
  const customerService = await readCustomerService(context, { customerServiceId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toCustomerServiceResource(customerService),
    fieldsets: parseFieldsets(input.query),
  });
}
