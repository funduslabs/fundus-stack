import { isSpiceDbInvalidArgument, writeRelationships, writeSchema } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { ProductManifest } from "../../../interfaces/ProductManifest.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";
import type { ProductSchemaInput } from "../interfaces/ProductSchemaInput.ts";
import { toNamespaceWriterUpdates } from "./toNamespaceWriterUpdates.ts";
import { toProductPrincipalUpdates } from "./toProductPrincipalUpdates.ts";
import { deleteNonPersonGrants } from "./deleteNonPersonGrants.ts";
import { deleteRetiredRelationships } from "./deleteRetiredRelationships.ts";
import { schemaOf } from "./schemaOf.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Writes the SpiceDB schema composed for the products, when it differs
 * from the one this replica wrote last, after deleting the grants a
 * people-only permission no longer accepts, the products' `principal` and `person`
 * relationships and the `writer` of each product's namespace. When SpiceDB
 * refuses it, a product whose manifest just
 * changed is the likely cause: such products fall back, one after the
 * other, to their stored manifest and count as `incompatible` until a
 * schema is accepted.
 *
 * @param context - The application context with SpiceDB.
 * @param input - The products read now and the stored manifests.
 * @returns The products as written, or a `500` with SpiceDB's error as the cause.
 */
export async function writeProductSchema(
  context: ApplicationContext,
  input: ProductSchemaInput,
): Promise<IResult<readonly RegisteredProduct[], RequestError>> {
  let products = input.products;
  const changed = products.filter(
    (product) => JSON.stringify(product.manifest) !== JSON.stringify(input.stored.get(product.slug)),
  );
  for (let fallbacks = 0; ; fallbacks += 1) {
    const written = await writeChanged(context, products);
    if (written.isOk) return ok(products);
    const next = changed[fallbacks];
    if (next === undefined || !isSpiceDbInvalidArgument(written.error.cause)) return written;
    context.logger.warn("SpiceDB refused the schema of a product", {
      product: next.slug,
      error: written.error.cause,
    });
    const stored = input.stored.get(next.slug);
    products = products.map((product) => (product.slug === next.slug ? fallBack(product, stored) : product));
  }
}

/** Writes schema, principals and namespace writers unless the schema is the one written last. */
async function writeChanged(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<IResult<void, RequestError>> {
  const schema = schemaOf(products);
  if (schema === useProductRegistry().schema) return ok(undefined);
  const retired = await deleteRetiredRelationships(context);
  if (!retired.isOk) return retired;
  const grants = await deleteNonPersonGrants(context, products);
  if (!grants.isOk) return grants;
  const schemaWritten = await writeSchema(context, schema);
  if (!schemaWritten.isOk) return err(spiceDbFailure(schemaWritten.error));
  const updates = [...toProductPrincipalUpdates(products), ...toNamespaceWriterUpdates(products)];
  const relationships = updates.length > 0 ? await writeRelationships(context, { updates }) : ok("");
  if (!relationships.isOk) return err(spiceDbFailure(relationships.error));
  useProductRegistry().schema = schema;
  return ok(undefined);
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
