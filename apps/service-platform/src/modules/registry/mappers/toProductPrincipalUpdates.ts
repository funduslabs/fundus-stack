import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { RegisteredProduct } from "../../../shared/products/index.ts";

/**
 * The relationships that make every user and service account a
 * `principal` of each known product, which a tenant's license reaches
 * through `licensed_<namespace>`.
 */
export function toProductPrincipalUpdates(products: readonly RegisteredProduct[]): RelationshipUpdate[] {
  return products
    .filter((product) => product.manifest !== undefined)
    .flatMap((product) =>
      ["user", "service_account"].map((type) => ({
        operation: "touch" as const,
        relationship: {
          resource: { type: "product", id: product.slug },
          relation: "principal",
          subject: { type, id: "*" },
        },
      })),
    );
}
