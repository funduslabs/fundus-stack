import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toProductResource } from "./toProductResource.ts";
import { listProducts } from "./listProducts.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { IListProductsRequest } from "../interfaces/IListProductsRequest.ts";

/**
 * `GET /organization/products`: a page of the products the caller may see,
 * each with whether it is enabled.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listProductsHandler(
  context: IRequestContext,
  input: IListProductsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listProducts(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  if (!administrator.isOk) return administrator;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view) =>
        applySparseFieldsets({
          resource: toProductResource(view.product, view.isEnabled, administrator.value),
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
