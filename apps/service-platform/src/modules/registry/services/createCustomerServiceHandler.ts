import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateCustomerServiceRequest } from "../interfaces/CreateCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { createCustomerService } from "./createCustomerService.ts";

/**
 * `POST /organization/customer-services`: registers a customer service.
 */
export async function createCustomerServiceHandler(
  context: RequestContext,
  input: CreateCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes, relationships } = input.body.data;
  const serviceAccountId = relationships?.serviceAccount?.data?.id;
  const created = await createCustomerService(context, {
    ...attributes,
    ...(serviceAccountId === undefined ? {} : { serviceAccountId }),
  });
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toCustomerServiceResource(created.value) }));
}
