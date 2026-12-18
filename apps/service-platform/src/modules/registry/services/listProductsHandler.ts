import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toProductResource } from "./toProductResource.ts";
import { listProducts } from "./listProducts.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { ListProductsRequest } from "../interfaces/ListProductsRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * `GET /organization/products`: a page of the products the caller may see,
 * each with whether it is enabled.
 */
export async function listProductsHandler(
  context: RequestContext,
  input: ListProductsRequest,
): Promise<OperationResult> {
  const page = await listProducts(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  const administrator = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.manage_organization" }),
  );
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view) =>
        applySparseFieldsets({
          resource: toProductResource(view.product, view.enabled, administrator),
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
