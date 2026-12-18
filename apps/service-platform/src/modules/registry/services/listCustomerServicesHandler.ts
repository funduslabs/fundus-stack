import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListCustomerServicesRequest } from "../interfaces/ListCustomerServicesRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { listCustomerServices } from "./listCustomerServices.ts";

/**
 * `GET /organization/customer-services`: a page of the organization's customer services.
 */
export async function listCustomerServicesHandler(
  context: RequestContext,
  input: ListCustomerServicesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listCustomerServices(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((customerService) =>
        applySparseFieldsets({ resource: toCustomerServiceResource(customerService), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
