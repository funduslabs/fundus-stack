import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateCustomerModuleRequest } from "../interfaces/CreateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { createCustomerModule } from "./createCustomerModule.ts";

/**
 * `POST /organization/customer-modules`: registers a customer module.
 */
export async function createCustomerModuleHandler(
  context: RequestContext,
  input: CreateCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createCustomerModule(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toCustomerModuleResource(created.value) }));
}
