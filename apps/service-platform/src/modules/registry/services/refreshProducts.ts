import { schemaFragmentProblemOf } from "@fundusstack/server-sdk/spicedb";
import { manifestSchema, namespaceOf } from "@fundusstack/platform-sdk/manifest";
import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTransaction } from "../../../repositories/runTransaction.ts";
import { withJobLock } from "../../../repositories/withJobLock.ts";
import type { IPlatformDatabase } from "../../../interfaces/IPlatformDatabase.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IRefreshProductsArgs } from "../interfaces/IRefreshProductsArgs.ts";
import type { IRegistryTransaction } from "../interfaces/IRegistryTransaction.ts";
import type { IStoredProduct } from "../interfaces/IStoredProduct.ts";
import { deleteUnlistedProducts } from "../repositories/deleteUnlistedProducts.ts";
import { listStoredProducts } from "../repositories/listStoredProducts.ts";
import { storeProduct } from "../repositories/storeProduct.ts";
import { REGISTRY_REFRESH_LOCK_KEY } from "../constants/REGISTRY_REFRESH_LOCK_KEY.ts";
import { leavingProductsOf } from "./leavingProductsOf.ts";
import { readManifest } from "./readManifest.ts";
import { registeredOutcomeOf } from "./registeredOutcomeOf.ts";
import { writeProductSchema } from "./writeProductSchema.ts";
import { serviceBuild } from "../../../services/serviceBuild.ts";
import { reportNestedConnection } from "../../../services/reportNestedConnection.ts";
import { requestErrorOf } from "../../../services/requestErrorOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import { useProductRegistryStore } from "../../../clients/useProductRegistryStore.ts";

/**
 * Registers the configured products,
 * one replica at a time under an advisory lock (`withJobLock`): forgets products no
 * replica registers any more (`leavingProductsOf`), with everything the
 * platform stores about them, reads every manifest, keeps the last fitting
 * manifest of a product that is unreachable (it stays in use,
 * `registeredOutcomeOf`) or no longer fits (so its permissions and
 * definitions stay) unless it no longer validates or its SpiceDB
 * fragment breaks the rules checked now, composes and
 * writes the SpiceDB schema, stores the outcome and makes it the registry
 * of this replica. Runs at start and every `durations.manifestRefresh`,
 * sooner once a product that is off here serves a manifest that fits (`createManifestRefreshWait`).
 * No transaction is open while it waits for a product or SpiceDB. The rows of
 * the registry are written last, in one transaction, so a refresh that fails
 * changes none of them.
 *
 * @param context - The logger and span of the work.
 * @param input - The writes of the other modules.
 * @returns Nothing, or why the products could not be registered.
 */
export async function refreshProducts(
  context: IWorkContext,
  input: IRefreshProductsArgs,
): Promise<IResult<void, IRequestError>> {
  const refreshed = await attempt(() =>
    withJobLock({
      pool: { ...usePlatformConfig().database, onNested: reportNestedConnection },
      key: REGISTRY_REFRESH_LOCK_KEY,
      work: (database) => refreshLockedProducts(context, { database, operations: input }),
    }),
  );
  return refreshed.isOk ? refreshed.value : err(requestErrorOf(refreshed.error));
}

/**
 * `refreshProducts` while this replica holds the lock, with the connection
 * that holds it.
 */
async function refreshLockedProducts(
  context: IWorkContext,
  input: { readonly database: IPlatformDatabase; readonly operations: IRefreshProductsArgs },
): Promise<IResult<void, IRequestError>> {
  const { database, operations } = input;
  const rows = await database.transaction((transaction) => listStoredProducts({ database: transaction }));
  const stored = new Map(rows.flatMap((row) => storedManifestOf(context, row)));
  const leaving = leavingProductsOf(rows, stored);
  const slugs = [...usePlatformConfig().products, ...leaving].map((product) => product.slug);
  const read = await readProducts(context, { rows, stored });
  const written = await writeProductSchema(context, {
    database,
    products: read,
    leaving,
    removedSlugs: rows.map((row) => row.slug).filter((slug) => !slugs.includes(slug)),
    operations,
    stored,
  });
  if (!written.isOk) return written;
  const products = written.value;
  const recorded = await runTransaction(database, async (transaction) => {
    await deleteUnlistedProducts({ database: transaction }, slugs);
    await storeProducts({ database: transaction }, products);
    return ok(undefined);
  });
  if (!recorded.isOk) return recorded;
  useProductRegistryStore().write({ ...useProductRegistry(), products });
  return ok(undefined);
}

/** Reads the manifest of every configured product and decides what becomes of it (`registeredOutcomeOf`). */
async function readProducts(
  context: IWorkContext,
  input: { readonly rows: readonly IStoredProduct[]; readonly stored: ReadonlyMap<string, IFundusManifest> },
): Promise<IRegisteredProduct[]> {
  const { rows, stored } = input;
  const readings = await Promise.all(usePlatformConfig().products.map((product) => readManifest(product)));
  return usePlatformConfig().products.map((config, index): IRegisteredProduct => {
    const reading = readings[index] ?? { status: "unreachable" as const };
    if (reading.reason !== undefined) {
      // Neither the configured slug nor the reason, which quotes the manifest or an error's message, is
      // logged (policy § 10.6 (1)); the operator reads both in the product's registry entry.
      context.logger.warn("a product manifest could not be used", {
        status: reading.status,
        ...(reading.error === undefined ? {} : { error: reading.error }),
      });
    }
    const outcome = registeredOutcomeOf({
      product: config,
      reading,
      stored: stored.get(config.slug),
      previous: rows.find((row) => row.slug === config.slug),
      platformVersion: serviceBuild().version,
    });
    return { slug: config.slug, namespace: namespaceOf(config.slug), config, ...outcome };
  });
}

/**
 * Stores the outcome of the refresh, every product checked at the same time.
 *
 * @param transaction - The last transaction of the refresh.
 * @param products - The products as registered now.
 */
async function storeProducts(
  transaction: IRegistryTransaction,
  products: readonly IRegisteredProduct[],
): Promise<void> {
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
}

/**
 * The stored manifest of a product as an entry by slug, or none when there
 * is none or it no longer validates or fits the SpiceDB rules (logged).
 */
function storedManifestOf(
  context: IWorkContext,
  row: IStoredProduct,
): (readonly [string, IFundusManifest])[] {
  if (row.manifest === null) return [];
  // The size limit applies to the fetched document, not to what was stored with defaults.
  const validated = manifestSchema.safeParse(row.manifest);
  const problem = validated.success
    ? schemaFragmentProblemOf({ namespace: namespaceOf(row.slug), fragment: validated.data.schema })
    : "it no longer validates";
  if (validated.success && problem === undefined) return [[row.slug, validated.data]];
  context.logger.warn("a stored product manifest is no longer used");
  return [];
}
