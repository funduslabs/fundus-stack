import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { listTenantProducts } from "./listTenantProducts.ts";
import { toTenantProductResource } from "./toTenantProductResource.ts";
import type { IListTenantProductsRequest } from "../interfaces/IListTenantProductsRequest.ts";
import { countActiveUsersOf } from "./countActiveUsersOf.ts";

/**
 * `GET /tenants/{tenantId}/products`: a page of the products and extensions
 * of the installation with whether each is enabled for the tenant and, for
 * the enabled ones, how many active users hold `<slug>.use` (operators). The
 * route has checked the tenant before.
 *
 * @param context - The request's context: the operator and logger.
 * @param input - The validated request with the tenant's id, sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listTenantProductsHandler(
  context: IRequestContext,
  input: IListTenantProductsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { tenantId } = input.path;
  const listed = await listTenantProducts(context, {
    tenantId,
    query: input.query,
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view) =>
        applySparseFieldsets({ resource: toTenantProductResource(tenantId, view), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
