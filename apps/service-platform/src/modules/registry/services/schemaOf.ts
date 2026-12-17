import { composeSchema } from "@fundusstack/authz";
import { catalogPermissions } from "../../../shared/authorization/catalogPermissions.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * The SpiceDB schema for these products: the base schema with the
 * permissions of every product whose manifest is known and their
 * fragments, and an `enabled_<namespace>` relation for every configured
 * product, so a product can be enabled before a manifest was ever read.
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
