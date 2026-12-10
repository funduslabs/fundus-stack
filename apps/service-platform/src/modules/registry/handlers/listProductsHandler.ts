import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@funduslabs/server";
import { toProductResource } from "../mappers/toProductResource.ts";
import { includedLicensesOf } from "../services/includedLicensesOf.ts";
import { listProducts } from "../services/listProducts.ts";
import { moduleViewOf } from "../services/moduleViewOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListProductsRequest } from "../interfaces/ListProductsRequest.ts";

/**
 * `GET /organization/products`: a page of the products offered to the
 * organization, with their licenses as `include` asks and what the host
 * loads of those the caller may use, and where to ask for a license
 * (`meta.salesEmail`) when the installation names one.
 */
export async function listProductsHandler(
  context: RequestContext,
  input: ListProductsRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: ["license"] });
  const page = await listProducts(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  const moduleViews = await Promise.all(page.rows.map((view) => moduleViewOf(context, view)));
  const { salesEmail } = context.config.licensing;
  return {
    status: 200,
    document: {
      ...createCollectionDocument({
        resources: page.rows.map((view, index) =>
          applySparseFieldsets({
            resource: toProductResource(view.product, view.license, moduleViews[index]),
            fieldsets,
          }),
        ),
        url: context.url,
        included: include.includes("license") ? await includedLicensesOf(context, page.rows) : [],
        ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
        ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
      }),
      ...(salesEmail === undefined ? {} : { meta: { salesEmail } }),
    },
  };
}
