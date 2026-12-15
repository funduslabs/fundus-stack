import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toProductResource } from "../mappers/toProductResource.ts";
import { listProducts } from "../services/listProducts.ts";
import { moduleViewOf } from "../services/moduleViewOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import type { ListProductsRequest } from "../interfaces/ListProductsRequest.ts";

/**
 * `GET /organization/products`: a page of the products the caller may see,
 * each with whether it is enabled and, for those the caller may use, what the
 * host loads.
 */
export async function listProductsHandler(
  context: RequestContext,
  input: ListProductsRequest,
): Promise<OperationResult> {
  const page = await listProducts(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  const moduleViews = await Promise.all(page.rows.map((view) => moduleViewOf(context, view)));
  const administrator = await hasTenantPermission(context, { permission: "platform.manage_organization" });
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view, index) =>
        applySparseFieldsets({
          resource: toProductResource(view.product, view.enabled, moduleViews[index], administrator),
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
