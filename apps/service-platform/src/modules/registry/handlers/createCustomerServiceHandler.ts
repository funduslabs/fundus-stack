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
  const { attributes, relationships } = input.body.data;
  const serviceAccountId = relationships?.serviceAccount?.data?.id;
  const created = await createCustomerService(context, {
    ...attributes,
    ...(serviceAccountId === undefined ? {} : { serviceAccountId }),
  });
  return createResourceResult({ status: 201, resource: toCustomerServiceResource(created) });
}
