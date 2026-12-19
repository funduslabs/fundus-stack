import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetCustomerModuleRequest } from "../interfaces/IGetCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { readCustomerModule } from "./readCustomerModule.ts";

/**
 * `GET /organization/customer-modules/{id}`: one customer module.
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
