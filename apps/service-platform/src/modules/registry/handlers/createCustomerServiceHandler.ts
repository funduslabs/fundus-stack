import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateCustomerServiceRequest } from "../interfaces/CreateCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { createCustomerService } from "../services/createCustomerService.ts";

/**
 * `POST /organization/customer-services`: registers a customer service.
 */
export async function createCustomerServiceHandler(
  context: RequestContext,
  input: CreateCustomerServiceRequest,
): Promise<OperationResult> {
  const created = await createCustomerService(context, input.body.data.attributes);
  return createResourceResult({ status: 201, resource: toCustomerServiceResource(created) });
}
