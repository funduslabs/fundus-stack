import { isSpiceDbInvalidArgument, writeRelationships, writeSchema } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IWriteProductSchemaArgs } from "../interfaces/IWriteProductSchemaArgs.ts";
import { toNamespaceWriterUpdates } from "./toNamespaceWriterUpdates.ts";
import { toProductPrincipalUpdates } from "./toProductPrincipalUpdates.ts";
import { deleteNonPersonGrants } from "./deleteNonPersonGrants.ts";
import { deleteRemovedProducts } from "./deleteRemovedProducts.ts";
import { deleteRetiredRelationships } from "./deleteRetiredRelationships.ts";
import { schemaOf } from "./schemaOf.ts";
import { SCHEMA_REFUSED_REASON } from "../constants/SCHEMA_REFUSED_REASON.ts";
import { retryQueuedRelationships } from "../../../repositories/retryQueuedRelationships.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import { useProductRegistryStore } from "../../../clients/useProductRegistryStore.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Writes the SpiceDB schema composed for the products, when it differs
 * from the one this replica wrote last, after deleting what is left of
 * removed products and the grants a people-only permission no longer
 * accepts, then the products' `principal` and `person`
 * relationships and the `writer` of each product's namespace, and makes
 * queued relationship changes that wait in backoff due
 * (`retryQueuedRelationships`). When SpiceDB
 * refuses it, a product whose manifest just
 * changed is the likely cause: such products fall back, one after the
 * other, to their stored manifest and count as `incompatible` until a
 * schema is accepted.
 *
 * @param context - The logger and span of the work.
 * @param input - The connection of the refresh, the products read now, the leaving and the removed ones and the stored manifests.
 * @returns The products as written, or a `500` with SpiceDB's error as the cause.
 */
export async function writeProductSchema(
  context: IWorkContext,
  input: IWriteProductSchemaArgs,
): Promise<IResult<readonly IRegisteredProduct[], IRequestError>> {
  let products = input.products;
  const changed = products.filter(
    (product) => JSON.stringify(product.manifest) !== JSON.stringify(input.stored.get(product.slug)),
  );
  for (let fallbacks = 0; ; fallbacks += 1) {
    const written = await writeChanged(context, { ...input, products });
    if (written.isOk) return ok(products);
    const next = changed[fallbacks];
    if (next === undefined || !isSpiceDbInvalidArgument(written.error.cause)) return written;
    context.logger.warn("SpiceDB refused the schema of a product", { error: written.error.cause });
    const stored = input.stored.get(next.slug);
    products = products.map((product) => (product.slug === next.slug ? fallBack(product, stored) : product));
  }
}

/** Writes schema, principals and namespace writers unless the schema is the one written last. */
async function writeChanged(
  context: IWorkContext,
  input: IWriteProductSchemaArgs,
): Promise<IResult<void, IRequestError>> {
  const { database, products, removedSlugs, operations } = input;
  const registered = [...products, ...input.leaving];
  const schema = schemaOf(registered);
  if (schema === useProductRegistry().schema) return ok(undefined);
  const retired = await deleteRetiredRelationships();
  if (!retired.isOk) return retired;
  const removed = await deleteRemovedProducts(context, { database, registered, removedSlugs, operations });
  if (!removed.isOk) return removed;
  const grants = await deleteNonPersonGrants(products);
  if (!grants.isOk) return grants;
  const schemaWritten = await writeSchema(useSpiceDb(), schema);
  if (!schemaWritten.isOk) return err(spiceDbFailure(schemaWritten.error));
  const updates = [...toProductPrincipalUpdates(products), ...toNamespaceWriterUpdates(products)];
  const relationships = updates.length > 0 ? await writeRelationships(useSpiceDb(), { updates }) : ok("");
  if (!relationships.isOk) return err(spiceDbFailure(relationships.error));
  await retryQueuedRelationships(database);
  useProductRegistryStore().write({ ...useProductRegistry(), schema });
  return ok(undefined);
}

/** The product as `incompatible` with its stored manifest, or none when none was ever stored. */
function fallBack(product: IRegisteredProduct, stored: IFundusManifest | undefined): IRegisteredProduct {
  const { manifest: _manifest, ...rest } = product;
  return {
    ...rest,
    status: "incompatible",
    reason: SCHEMA_REFUSED_REASON,
    ...(stored === undefined ? {} : { manifest: stored }),
  };
}
