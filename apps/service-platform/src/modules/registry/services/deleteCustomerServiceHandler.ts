import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteCustomerServiceRequest } from "../interfaces/DeleteCustomerServiceRequest.ts";
import { deleteCustomerService } from "./deleteCustomerService.ts";

/**
 * `DELETE /organization/customer-services/{id}`: removes a customer service.
 */
export async function deleteCustomerServiceHandler(
  context: RequestContext,
  input: DeleteCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteCustomerService(context, {
    customerServiceId: input.path.id,
    ifMatch: input.headers["if-match"],
    access: input.access,
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
