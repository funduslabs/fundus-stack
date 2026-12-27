import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parseFieldsets, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetCustomerServiceRequest } from "../interfaces/IGetCustomerServiceRequest.ts";
import { toCustomerServiceResult } from "./toCustomerServiceResult.ts";
import { readCustomerService } from "./readCustomerService.ts";

/**
 * `GET /organization/customer-services/{id}`: one customer service.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the service's id and sparse fieldsets.
 * @returns The `200` with the service and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getCustomerServiceHandler(
  context: IRequestContext,
  input: IGetCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const customerService = await readCustomerService(context, { customerServiceId: input.path.id });
  if (!customerService.isOk) return customerService;
  return ok(
    toCustomerServiceResult({
      status: 200,
      customerService: customerService.value,
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
