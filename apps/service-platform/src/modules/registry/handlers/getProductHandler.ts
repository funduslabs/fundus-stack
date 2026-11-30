import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toProductResource } from "../mappers/toProductResource.ts";
import { includedLicensesOf } from "../services/includedLicensesOf.ts";
import { readProduct } from "../services/readProduct.ts";

/**
 * `GET /organization/products/{id}`: one product, with its license as `include` asks.
 */
export const getProductHandler: OperationHandler<"getProduct"> = async (context, input) => {
  const include = parseInclude({ value: input.query.include, allowed: ["license"] });
  const view = await readProduct(context, { product: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toProductResource(view.product, view.license),
    fieldsets: parseFieldsets(input.query),
    included: include.includes("license") ? await includedLicensesOf(context, [view]) : [],
  });
};
