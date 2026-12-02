import { createResourceResult, parseFieldsets, parseInclude, type OperationResult } from "@funduslabs/server";
import { toProductResource } from "../mappers/toProductResource.ts";
import { includedLicensesOf } from "../services/includedLicensesOf.ts";
import { moduleViewOf } from "../services/moduleViewOf.ts";
import { readProduct } from "../services/readProduct.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetProductRequest } from "../interfaces/GetProductRequest.ts";

/**
 * `GET /organization/products/{id}`: one product, with its license as `include` asks.
 */
export async function getProductHandler(
  context: RequestContext,
  input: GetProductRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: ["license"] });
  const view = await readProduct(context, { product: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toProductResource(view.product, view.license, await moduleViewOf(context, view)),
    fieldsets: parseFieldsets(input.query),
    included: include.includes("license") ? await includedLicensesOf(context, [view]) : [],
  });
}
