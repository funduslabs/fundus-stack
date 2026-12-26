import {
  deleteRelationships,
  isSpiceDbInvalidArgument,
  readRelationships,
  readSchema,
} from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { namespaceOf } from "@fundusstack/platform-sdk/manifest";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import type { IDeleteRemovedProductsArgs } from "../interfaces/IDeleteRemovedProductsArgs.ts";
import type { IRemovedProduct } from "../interfaces/IRemovedProduct.ts";
import { deleteTenantsProduct } from "./deleteTenantsProduct.ts";
import { removedProductFiltersOf } from "./removedProductFiltersOf.ts";

/**
 * Deletes, before a schema without them is written, what the platform
 * stores about products that no replica registers any more: first what the
 * tenants hold of them (`deleteTenantsProduct`), so nothing writes their
 * relationships again, then every relationship of their relations and
 * definitions (`removedProductFiltersOf`). SpiceDB refuses a schema without
 * a relation or definition that relationships still use. The products are
 * those the registry stored and those whose `enabled_<namespace>` the
 * stored schema still has; one that is registered, but unreachable or
 * incompatible, is never among them. Every step can be repeated after a
 * failure.
 *
 * @param context - The logger and span of the work.
 * @param input - The connection of the refresh, the registered products, the slugs of the removed ones and the writes of the other modules.
 * @returns Nothing, or a `500` with SpiceDB's error as the cause.
 */
export async function deleteRemovedProducts(
  context: IWorkContext,
  input: IDeleteRemovedProductsArgs,
): Promise<IResult<void, IRequestError>> {
  const schema = await readSchema(useSpiceDb());
  const stored = schema.isOk ? schema.value : "";
  const removed = await removedProductsOf(stored, input);
  if (!removed.isOk) return removed;
  const { database, operations } = input;
  for (const { slug } of removed.value) {
    if (slug !== undefined) await deleteTenantsProduct(context, { database, product: slug, operations });
  }
  for (const filter of removed.value.flatMap((product) => removedProductFiltersOf(stored, product))) {
    const deleted = await deleteRelationships(useSpiceDb(), { filter });
    // A relation the stored schema does not know has no relationships.
    if (!deleted.isOk && !isSpiceDbInvalidArgument(deleted.error)) return err(spiceDbFailure(deleted.error));
  }
  if (removed.value.length > 0) {
    context.logger.info("removed products deleted", { count: removed.value.length });
  }
  return ok(undefined);
}

/** The removed products of the registry, then those only the stored schema still names. */
async function removedProductsOf(
  stored: string,
  input: IDeleteRemovedProductsArgs,
): Promise<IResult<IRemovedProduct[], IRequestError>> {
  const registered = new Set(input.registered.map((product) => product.namespace));
  const removed: IRemovedProduct[] = input.removedSlugs
    .map((slug) => ({ slug, namespace: namespaceOf(slug) }))
    .filter((product) => !registered.has(product.namespace));
  for (const [, namespace = ""] of stored.matchAll(/^\s*relation enabled_(\w+): product$/gmu)) {
    if (registered.has(namespace) || removed.some((product) => product.namespace === namespace)) continue;
    const slug = await writerOf(namespace);
    if (!slug.isOk) return slug;
    removed.push({ namespace, ...(slug.value === undefined ? {} : { slug: slug.value }) });
  }
  return ok(removed);
}

/** The slug of the product whose service account writes the namespace, if one does. */
async function writerOf(namespace: string): Promise<IResult<string | undefined, IRequestError>> {
  const writers = await readRelationships(useSpiceDb(), {
    filter: { resourceType: "product_namespace", resourceId: namespace, relation: "writer" },
    consistency: { kind: "full" },
  });
  if (writers.isOk) return ok(writers.value[0]?.subject.id);
  return isSpiceDbInvalidArgument(writers.error) ? ok(undefined) : err(spiceDbFailure(writers.error));
}
