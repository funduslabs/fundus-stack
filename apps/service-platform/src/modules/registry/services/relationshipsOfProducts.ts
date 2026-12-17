import { isSpiceDbInvalidArgument, readRelationships } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Reads from SpiceDB which tenants hold the relationships of which
 * installed products, `tenant#enabled_<namespace>` or the membership of the
 * product's service account, as a map from tenant id to product slugs.
 * `syncEnabledProducts` deletes those of a product that has no row for the
 * tenant, which nothing else finds. A product whose relation the schema does not know yet (no
 * manifest was read) has no relationships to find and is left out.
 */
export async function relationshipsOfProducts(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<Map<string, Set<string>>> {
  const found = new Map<string, Set<string>>();
  const remember = (tenantId: string, slug: string): void => {
    found.set(tenantId, (found.get(tenantId) ?? new Set<string>()).add(slug));
  };
  for (const product of products) {
    const filters = [
      { resourceType: "tenant", relation: `enabled_${product.namespace}` },
      { resourceType: "tenant", relation: "member", subject: { type: "service_account", id: product.slug } },
    ];
    for (const filter of filters) {
      const read = await readRelationships(context, { filter, consistency: { kind: "full" } });
      const relationships = !read.isOk && isSpiceDbInvalidArgument(read.error) ? [] : unwrapSpiceDb(read);
      for (const relationship of relationships) remember(relationship.resource.id, product.slug);
    }
  }
  return found;
}
