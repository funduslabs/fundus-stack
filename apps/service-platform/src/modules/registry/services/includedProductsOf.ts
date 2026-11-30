import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import type { License } from "../interfaces/License.ts";
import { toProductResource } from "../mappers/toProductResource.ts";

/**
 * The product resources of licenses for `include=product`, each once.
 */
export function includedProductsOf(context: RequestContext, licenses: readonly License[]): JsonApiResource[] {
  return [...new Set(licenses.map((license) => license.product))].flatMap((slug) => {
    const product = findRegisteredProduct(context, slug);
    const license = licenses.find((candidate) => candidate.product === slug);
    return product === undefined ? [] : [toProductResource(product, license)];
  });
}
