import { catalogPermissions } from "../../../shared/authorization/index.ts";
import { composeSchema } from "../../../shared/clients/spicedb/index.ts";
import type { RegisteredProduct } from "../../../shared/products/index.ts";

/**
 * The SpiceDB schema for these products: the base schema with the
 * permissions of every product whose manifest is known and their
 * fragments, and a `licensed_<namespace>` relation for every configured
 * product, so licenses can be written before a manifest was ever read.
 */
export function schemaOf(products: readonly RegisteredProduct[]): string {
  const known = products.filter((product) => product.manifest !== undefined);
  return composeSchema({
    permissions: catalogPermissions({ registry: { products: known } }),
    products: products.map((product) => ({
      namespace: product.namespace,
      fragment: product.manifest?.schema ?? "",
    })),
  });
}
