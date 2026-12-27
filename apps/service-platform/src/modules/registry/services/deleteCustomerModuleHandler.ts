import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteCustomerModuleRequest } from "../interfaces/IDeleteCustomerModuleRequest.ts";
import { deleteCustomerModule } from "./deleteCustomerModule.ts";

/**
 * `DELETE /organization/customer-modules/{id}`: removes a customer module.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the module's id and its `If-Match`.
 * @returns The `204`, or the error of the removal, e.g. an unknown module or a stale `ETag`.
 */
export async function deleteCustomerModuleHandler(
  context: IRequestContext,
  input: IDeleteCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteCustomerModule(context, {
    customerModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
