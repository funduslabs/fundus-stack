import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toProductResource } from "../mappers/toProductResource.ts";
import { includedLicensesOf } from "../services/includedLicensesOf.ts";
import { listProducts } from "../services/listProducts.ts";

/**
 * `GET /organization/products`: a page of the products offered to the
 * organization, with their licenses as `include` asks.
 */
export const listProductsHandler: OperationHandler<"listProducts"> = async (context, input) => {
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
};
