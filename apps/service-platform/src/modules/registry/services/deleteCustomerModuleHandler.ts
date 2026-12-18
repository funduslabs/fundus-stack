import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteCustomerModuleRequest } from "../interfaces/DeleteCustomerModuleRequest.ts";
import { deleteCustomerModule } from "./deleteCustomerModule.ts";

/**
 * `DELETE /organization/customer-modules/{id}`: removes a customer module.
 */
export async function deleteCustomerModuleHandler(
  context: RequestContext,
  input: DeleteCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteCustomerModule(context, {
    customerModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
