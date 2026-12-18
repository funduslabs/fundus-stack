import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetCustomerModuleRequest } from "../interfaces/GetCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { readCustomerModule } from "./readCustomerModule.ts";

/**
 * `GET /organization/customer-modules/{id}`: one customer module.
 */
export async function getCustomerModuleHandler(
  context: RequestContext,
  input: GetCustomerModuleRequest,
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
