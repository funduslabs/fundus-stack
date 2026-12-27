import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteCustomerServiceRequest } from "../interfaces/IDeleteCustomerServiceRequest.ts";
import { deleteCustomerService } from "./deleteCustomerService.ts";

/**
 * `DELETE /organization/customer-services/{id}`: removes a customer service.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the service's id, its `If-Match` and the caller's access.
 * @returns The `204`, or the error of the removal, e.g. an unknown service or a stale `ETag`.
 */
export async function deleteCustomerServiceHandler(
  context: IRequestContext,
  input: IDeleteCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteCustomerService(context, {
    customerServiceId: input.path.id,
    ifMatch: input.headers["if-match"],
    access: input.access,
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
