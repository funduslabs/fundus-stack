import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateCustomerServiceRequest } from "../interfaces/IUpdateCustomerServiceRequest.ts";
import { toCustomerServiceResult } from "./toCustomerServiceResult.ts";
import { updateCustomerService } from "./updateCustomerService.ts";

/**
 * `PATCH /organization/customer-services/{id}`: changes the URL, the
 * certificate authority or the status of a customer service.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the service's id, the update document and its `If-Match`.
 * @returns The `200` with the service as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateCustomerServiceHandler(
  context: IRequestContext,
  input: IUpdateCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerService = await updateCustomerService(context, {
    customerServiceId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!customerService.isOk) return customerService;
  return ok(toCustomerServiceResult({ status: 200, customerService: customerService.value }));
}
