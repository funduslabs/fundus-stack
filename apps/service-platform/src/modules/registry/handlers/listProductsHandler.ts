import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import { toProductResource } from "../mappers/toProductResource.ts";
import { includedLicensesOf } from "../services/includedLicensesOf.ts";
import { listProducts } from "../services/listProducts.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListProductsRequest } from "../interfaces/ListProductsRequest.ts";

/**
 * `GET /organization/products`: a page of the products offered to the
 * organization, with their licenses as `include` asks.
 */
export async function listProductsHandler(
  context: RequestContext,
  input: ListProductsRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: ["license"] });
  const page = await listProducts(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view) =>
        applySparseFieldsets({ resource: toProductResource(view.product, view.license), fieldsets }),
      ),
      url: context.url,
      included: include.includes("license") ? await includedLicensesOf(context, page.rows) : [],
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
