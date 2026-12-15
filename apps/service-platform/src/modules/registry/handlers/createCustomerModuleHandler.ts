import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateCustomerModuleRequest } from "../interfaces/CreateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "../mappers/toCustomerModuleResource.ts";
import { createCustomerModule } from "../services/createCustomerModule.ts";

/**
 * `POST /organization/customer-modules`: registers a customer module.
 */
export async function createCustomerModuleHandler(
  context: RequestContext,
  input: CreateCustomerModuleRequest,
): Promise<OperationResult> {
  const created = await createCustomerModule(context, input.body.data.attributes);
  return createResourceResult({ status: 201, resource: toCustomerModuleResource(created) });
}
