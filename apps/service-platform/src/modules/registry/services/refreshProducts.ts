import { schemaFragmentProblemOf } from "@fundusstack/authz";
import { manifestSchema, namespaceOf } from "@fundusstack/manifest";
import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import { runTransaction } from "../../../repositories/runTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { ProductManifest } from "../../../interfaces/ProductManifest.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";
import type { RegistryTransaction } from "../interfaces/RegistryTransaction.ts";
import type { StoredProduct } from "../interfaces/StoredProduct.ts";
import { deleteUnlistedProducts } from "../repositories/deleteUnlistedProducts.ts";
import { listStoredProducts } from "../repositories/listStoredProducts.ts";
import { storeProduct } from "../repositories/storeProduct.ts";
import { registryRefreshLockKey } from "../constants/registryRefreshLockKey.ts";
import { readManifest } from "./readManifest.ts";
import { registeredOutcomeOf } from "./registeredOutcomeOf.ts";
import { writeProductSchema } from "./writeProductSchema.ts";
import { SERVICE_BUILD } from "../../../constants/SERVICE_BUILD.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Registers the configured products (ADR G-0011 §3.4, §7.2, G-0016 §6.3),
 * one replica at a time under an advisory lock: forgets products no
 * longer configured, reads every manifest, keeps the last fitting
 * manifest of a product that is unreachable (it stays in use,
 * `registeredOutcomeOf`) or no longer fits (so its permissions and
 * definitions stay) unless it no longer validates or its SpiceDB
 * fragment breaks the rules checked now (ADR G-0011 §7.4.6), composes and
 * writes the SpiceDB schema, stores the outcome and makes it the registry
 * of this replica. Runs at start and every `durations.manifestRefresh`.
 * A failure rolls the rows back.
 *
 * @param context - The application context.
 * @returns Nothing, or why the products could not be registered.
 */
export function refreshProducts(context: ApplicationContext): Promise<IResult<void, RequestError>> {
  return runTransaction(useDatabase(), async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${registryRefreshLockKey})`);
    return refreshLockedProducts(context, { database: transaction });
  });
}

/**
 * `refreshProducts` while this replica holds the lock, every row read and
 * written in the locked transaction, so a refresh that fails changes no row.
 */
async function refreshLockedProducts(
  context: ApplicationContext,
  transaction: RegistryTransaction,
): Promise<IResult<void, RequestError>> {
  const slugs = usePlatformConfig().products.map((product) => product.slug);
  await deleteUnlistedProducts(transaction, slugs);
  const rows = await listStoredProducts(transaction);
  const stored = new Map(rows.flatMap((row) => storedManifestOf(context, row)));
  const readings = await Promise.all(
    usePlatformConfig().products.map((product) => readManifest(context, product)),
  );
  const read = usePlatformConfig().products.map((config, index): RegisteredProduct => {
    const reading = readings[index] ?? { status: "unreachable" as const };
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
      platformVersion: SERVICE_BUILD.version,
    });
    return { slug: config.slug, namespace: namespaceOf(config.slug), config, ...outcome };
  });
  const written = await writeProductSchema(context, { products: read, stored });
  if (!written.isOk) return written;
  const products = written.value;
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
  useProductRegistry().products = products;
  return ok(undefined);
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
