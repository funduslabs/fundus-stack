import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteCustomerServiceRequest } from "../interfaces/IDeleteCustomerServiceRequest.ts";
import { deleteCustomerService } from "./deleteCustomerService.ts";

/**
 * `DELETE /organization/customer-services/{id}`: removes a customer service.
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
