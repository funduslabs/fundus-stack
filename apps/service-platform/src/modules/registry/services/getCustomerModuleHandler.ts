import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetCustomerModuleRequest } from "../interfaces/IGetCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { readCustomerModule } from "./readCustomerModule.ts";

/**
 * `GET /organization/customer-modules/{id}`: one customer module.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the module's id and sparse fieldsets.
 * @returns The `200` with the module and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getCustomerModuleHandler(
  context: IRequestContext,
  input: IGetCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerModule = await readCustomerModule(context, { customerModuleId: input.path.id });
  if (!customerModule.isOk) return customerModule;
  return ok(
    createResourceResult({
      status: 200,
      resource: toCustomerModuleResource(customerModule.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
