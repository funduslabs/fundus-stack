import { schemaFragmentProblemOf } from "@funduslabs/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { namespaceOf, type ProductManifest, type RegisteredProduct } from "../../../shared/products/index.ts";
import { listStoredProducts } from "../repositories/listStoredProducts.ts";
import { storeProduct } from "../repositories/storeProduct.ts";
import { readManifest } from "./readManifest.ts";
import { writeProductSchema } from "./writeProductSchema.ts";

/**
 * Registers the configured products (ADR G-0011 §3.4, §7.2): reads every
 * manifest, keeps the last fitting manifest of a product that is
 * unreachable or no longer fits (so its permissions and definitions
 * stay) unless its SpiceDB fragment breaks the rules checked now (ADR
 * G-0011 §7.4.6), composes and writes the SpiceDB schema, stores the outcome and
 * makes it the registry of this replica. Runs at start and every
 * `durations.manifestRefresh`.
 */
export async function refreshProducts(context: ApplicationContext): Promise<void> {
  const stored = new Map<string, ProductManifest>(
    (await listStoredProducts(context)).flatMap((row) => {
      if (row.manifest === null) return [];
      const problem = schemaFragmentProblemOf({
        namespace: namespaceOf(row.slug),
        fragment: row.manifest.schema,
      });
      if (problem === undefined) return [[row.slug, row.manifest] as const];
      context.logger.warn("a stored product manifest is no longer used", {
        product: row.slug,
        reason: problem,
      });
      return [];
    }),
  );
  const readings = await Promise.all(
    context.config.products.map((product) => readManifest(context, product)),
  );
  const read = context.config.products.map((config, index): RegisteredProduct => {
    const reading = readings[index] ?? { status: "unreachable" as const };
    if (reading.reason !== undefined) {
      context.logger.warn("a product manifest could not be used", {
        product: config.slug,
        reason: reading.reason,
      });
    }
    const manifest = reading.manifest ?? stored.get(config.slug);
    return {
      slug: config.slug,
      namespace: namespaceOf(config.slug),
      config,
      status: reading.status,
      ...(manifest === undefined ? {} : { manifest }),
    };
  });
  const products = await writeProductSchema(context, { products: read, stored });
  const checkedAt = new Date();
  await Promise.all(
    products.map((product) =>
      storeProduct(context, {
        slug: product.slug,
        status: product.status,
        manifest: product.manifest ?? null,
        checkedAt,
      }),
    ),
  );
  context.registry.products = products;
}
