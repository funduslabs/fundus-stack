import { schemaFragmentProblemOf } from "@fundusstack/authz";
import { manifestSchema } from "@fundusstack/manifest";
import { sql } from "drizzle-orm";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { namespaceOf, type ProductManifest, type RegisteredProduct } from "../../../shared/products/index.ts";
import type { RegistryTransaction } from "../interfaces/RegistryTransaction.ts";
import type { StoredProduct } from "../interfaces/StoredProduct.ts";
import { deleteUnlistedProducts } from "../repositories/deleteUnlistedProducts.ts";
import { listStoredProducts } from "../repositories/listStoredProducts.ts";
import { storeProduct } from "../repositories/storeProduct.ts";
import { registryRefreshLockKey } from "../registryRefreshLockKey.ts";
import { claimEventPrefixes } from "./claimEventPrefixes.ts";
import { readManifest } from "./readManifest.ts";
import { registeredOutcomeOf } from "./registeredOutcomeOf.ts";
import { writeProductSchema } from "./writeProductSchema.ts";

/**
 * Registers the configured products (ADR G-0011 §3.4, §7.2, G-0016 §6.3),
 * one replica at a time under an advisory lock: forgets products no
 * longer configured (releasing their event prefixes), reads every
 * manifest, keeps the last fitting manifest of a product that is
 * unreachable (it stays in use, `registeredOutcomeOf`) or no longer fits (so its permissions, definitions and
 * event prefix stay) unless it no longer validates or its SpiceDB
 * fragment breaks the rules checked now (ADR G-0011 §7.4.6), keeps every
 * event prefix with one product (`claimEventPrefixes`), composes and
 * writes the SpiceDB schema, stores the outcome and makes it the registry
 * of this replica. Runs at start and every `durations.manifestRefresh`.
 */
export async function refreshProducts(context: ApplicationContext): Promise<void> {
  await context.database.transaction(async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${registryRefreshLockKey})`);
    await refreshLockedProducts(context, { database: transaction });
  });
}

/**
 * `refreshProducts` while this replica holds the lock, every row read and
 * written in the locked transaction, so a refresh that fails changes no row.
 */
async function refreshLockedProducts(
  context: ApplicationContext,
  transaction: RegistryTransaction,
): Promise<void> {
  const slugs = context.config.products.map((product) => product.slug);
  await deleteUnlistedProducts(transaction, slugs);
  const rows = await listStoredProducts(transaction);
  const claims = claimEventPrefixes({
    slugs,
    stored: new Map(rows.flatMap((row) => storedManifestOf(context, row))),
    readings: await Promise.all(context.config.products.map((product) => readManifest(context, product))),
  });
  const stored = claims.stored;
  const read = context.config.products.map((config, index): RegisteredProduct => {
    const reading = claims.readings[index] ?? { status: "unreachable" as const };
    if (reading.reason !== undefined) {
      // The reason of a failed fetch quotes the error's message, so the error is logged instead.
      context.logger.warn("a product manifest could not be used", {
        product: config.slug,
        ...(reading.error === undefined ? { reason: reading.reason } : { error: reading.error }),
      });
    }
    const outcome = registeredOutcomeOf({
      product: config,
      reading,
      stored: stored.get(config.slug),
      previous: rows.find((row) => row.slug === config.slug),
      platformVersion: context.build.version,
    });
    return { slug: config.slug, namespace: namespaceOf(config.slug), config, ...outcome };
  });
  const products = await writeProductSchema(context, { products: read, stored });
  const checkedAt = new Date();
  for (const product of products) {
    await storeProduct(transaction, {
      slug: product.slug,
      status: product.status,
      manifest: product.manifest ?? null,
      reason: product.reason ?? null,
      checkedAt,
    });
  }
  context.registry.products = products;
}

/**
 * The stored manifest of a product as an entry by slug, or none when there
 * is none or it no longer validates or fits the SpiceDB rules (logged).
 */
function storedManifestOf(
  context: ApplicationContext,
  row: StoredProduct,
): (readonly [string, ProductManifest])[] {
  if (row.manifest === null) return [];
  // The size limit applies to the fetched document, not to what was stored with defaults.
  const validated = manifestSchema.safeParse(row.manifest);
  const problem = validated.success
    ? schemaFragmentProblemOf({ namespace: namespaceOf(row.slug), fragment: validated.data.schema })
    : "it no longer validates";
  if (validated.success && problem === undefined) return [[row.slug, validated.data]];
  context.logger.warn("a stored product manifest is no longer used", { product: row.slug, reason: problem });
  return [];
}
