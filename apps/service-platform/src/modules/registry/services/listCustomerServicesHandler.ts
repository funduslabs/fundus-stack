import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListCustomerServicesRequest } from "../interfaces/IListCustomerServicesRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { listCustomerServices } from "./listCustomerServices.ts";

/**
 * `GET /organization/customer-services`: a page of the organization's customer services.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with filters, sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listCustomerServicesHandler(
  context: IRequestContext,
  input: IListCustomerServicesRequest,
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
