import { isSpiceDbInvalidArgument, readRelationships } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/**
 * Reads from SpiceDB which tenants hold the relationships of which
 * installed products, `tenant#enabled_<namespace>` or the membership of the
 * product's service account, as a map from tenant id to product slugs.
 * `syncEnabledProducts` deletes those of a product that has no row for the
 * tenant, which nothing else finds. A product whose relation the schema does not know yet (no
 * manifest was read) has no relationships to find and is left out.
 *
 * @param context - The application context with SpiceDB.
 * @param products - The installed products.
 * @returns The map, or a `500` with SpiceDB's error as the cause.
 */
export async function relationshipsOfProducts(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<IResult<Map<string, Set<string>>, RequestError>> {
  const found = new Map<string, Set<string>>();
  const filters = products.flatMap((product) => [
    { slug: product.slug, filter: { resourceType: "tenant", relation: `enabled_${product.namespace}` } },
    {
      slug: product.slug,
      filter: {
        resourceType: "tenant",
        relation: "member",
        subject: { type: "service_account", id: product.slug },
      },
    },
  ]);
  for (const { slug, filter } of filters) {
    const read = await readRelationships(context, { filter, consistency: { kind: "full" } });
    if (!read.isOk && !isSpiceDbInvalidArgument(read.error)) return err(spiceDbFailure(read.error));
    for (const relationship of read.isOk ? read.value : []) {
      const tenantId = relationship.resource.id;
      found.set(tenantId, (found.get(tenantId) ?? new Set<string>()).add(slug));
    }
  }
  return ok(found);
}
