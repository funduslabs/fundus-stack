import { composeSchema } from "@fundusstack/server-sdk/spicedb";
import { catalogPermissions } from "../../../services/catalogPermissions.ts";
import type { IKnownProduct } from "../../../interfaces/IKnownProduct.ts";

/**
 * The SpiceDB schema for these products: the base schema with the
 * permissions of every product whose manifest is known and their
 * fragments, and an `enabled_<namespace>` relation for every configured
 * product, so a product can be enabled before a manifest was ever read.
 *
 * @param products - Every configured product and every leaving one (`leavingProductsOf`), with its manifest when one is known.
 * @returns The composed SpiceDB schema.
 */
export function schemaOf(products: readonly IKnownProduct[]): string {
  const known = products.filter((product) => product.manifest !== undefined);
  return composeSchema({
    permissions: catalogPermissions({ products: known }),
    products: products.map((product) => ({
      namespace: product.namespace,
      fragment: product.manifest?.schema ?? "",
    })),
  });
}
