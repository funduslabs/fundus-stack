import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetCustomerServiceRequest } from "../interfaces/GetCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { readCustomerService } from "./readCustomerService.ts";

/**
 * `GET /organization/customer-services/{id}`: one customer service.
 */
export async function getCustomerServiceHandler(
  context: RequestContext,
  input: GetCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerService = await readCustomerService(context, { customerServiceId: input.path.id });
  if (!customerService.isOk) return customerService;
  return ok(
    createResourceResult({
      status: 200,
      resource: toCustomerServiceResource(customerService.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
