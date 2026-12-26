import { isSpiceDbInvalidArgument, readRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Reads from SpiceDB which tenants hold the relationships of which
 * installed products, `tenant#enabled_<namespace>` or the membership of the
 * product's service account, as a map from tenant id to product slugs.
 * `syncEnabledProducts` deletes those of a product that has no row for the
 * tenant, which nothing else finds. A product whose relation the schema does not know yet (no
 * manifest was read) has no relationships to find and is left out.
 *
 * @param products - The installed products.
 * @returns The map, or a `500` with SpiceDB's error as the cause.
 */
export async function relationshipsOfProducts(
  products: readonly IRegisteredProduct[],
): Promise<IResult<Map<string, Set<string>>, IRequestError>> {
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
    const read = await readRelationships(useSpiceDb(), { filter, consistency: { kind: "full" } });
    if (!read.isOk && !isSpiceDbInvalidArgument(read.error)) return err(spiceDbFailure(read.error));
    for (const relationship of read.isOk ? read.value : []) {
      const tenantId = relationship.resource.id;
      found.set(tenantId, (found.get(tenantId) ?? new Set<string>()).add(slug));
    }
  }
  return ok(found);
}
