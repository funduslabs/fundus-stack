import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetCustomerModuleRequest } from "../interfaces/GetCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "../mappers/toCustomerModuleResource.ts";
import { readCustomerModule } from "../services/readCustomerModule.ts";

/**
 * `GET /organization/customer-modules/{id}`: one customer module.
 */
export async function getCustomerModuleHandler(
  context: RequestContext,
  input: GetCustomerModuleRequest,
): Promise<OperationResult> {
  const customerModule = await readCustomerModule(context, { customerModuleId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toCustomerModuleResource(customerModule),
    fieldsets: parseFieldsets(input.query),
  });
}
