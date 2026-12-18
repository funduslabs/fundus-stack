import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateCustomerServiceRequest } from "../interfaces/UpdateCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { updateCustomerService } from "./updateCustomerService.ts";

/**
 * `PATCH /organization/customer-services/{id}`: changes the URL, the
 * certificate authority or the status of a customer service.
 */
export async function updateCustomerServiceHandler(
  context: RequestContext,
  input: UpdateCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerService = await updateCustomerService(context, {
    customerServiceId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!customerService.isOk) return customerService;
  return ok(
    createResourceResult({ status: 200, resource: toCustomerServiceResource(customerService.value) }),
  );
}
