import { isSpiceDbInvalidArgument, writeRelationships, writeSchema } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";
import type { ProductSchemaInput } from "../interfaces/ProductSchemaInput.ts";
import { toNamespaceWriterUpdates } from "../mappers/toNamespaceWriterUpdates.ts";
import { toProductPrincipalUpdates } from "../mappers/toProductPrincipalUpdates.ts";
import { deleteNonPersonGrants } from "./deleteNonPersonGrants.ts";
import { deleteRetiredRelationships } from "./deleteRetiredRelationships.ts";
import { schemaOf } from "./schemaOf.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Writes the SpiceDB schema composed for the products, when it differs
 * from the one this replica wrote last, after deleting the grants a
 * people-only permission no longer accepts, the products' `principal` and `person`
 * relationships and the `writer` of each product's namespace. When SpiceDB
 * refuses it, a product whose manifest just
 * changed is the likely cause: such products fall back, one after the
 * other, to their stored manifest and count as `incompatible` until a
 * schema is accepted. Returns the products as written.
 */
export async function writeProductSchema(
  context: ApplicationContext,
  input: ProductSchemaInput,
): Promise<readonly RegisteredProduct[]> {
  let products = input.products;
  const changed = products.filter(
    (product) => JSON.stringify(product.manifest) !== JSON.stringify(input.stored.get(product.slug)),
  );
  for (let fallbacks = 0; ; fallbacks += 1) {
    try {
      await writeChanged(context, products);
      return products;
    } catch (error) {
      const next = changed[fallbacks];
      if (next === undefined || !isSpiceDbInvalidArgument(error)) throw error;
      context.logger.warn("SpiceDB refused the schema of a product", { product: next.slug, error });
      const stored = input.stored.get(next.slug);
      products = products.map((product) =>
        product.slug === next.slug ? fallBack(product, stored) : product,
      );
    }
  }
}

/** Writes schema, principals and namespace writers unless the schema is the one written last. */
async function writeChanged(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<void> {
  const schema = schemaOf(products);
  if (schema === context.registry.schema) return;
  await deleteRetiredRelationships(context);
  await deleteNonPersonGrants(context, products);
  unwrapSpiceDb(await writeSchema(context, schema));
  const updates = [...toProductPrincipalUpdates(products), ...toNamespaceWriterUpdates(products)];
  if (updates.length > 0) unwrapSpiceDb(await writeRelationships(context, { updates }));
  context.registry.schema = schema;
}

/** The product as `incompatible` with its stored manifest, or none when none was ever stored. */
function fallBack(product: RegisteredProduct, stored: ProductManifest | undefined): RegisteredProduct {
  const { manifest: _manifest, ...rest } = product;
  return {
    ...rest,
    status: "incompatible",
    reason: "SpiceDB refused its schema",
    ...(stored === undefined ? {} : { manifest: stored }),
  };
}
