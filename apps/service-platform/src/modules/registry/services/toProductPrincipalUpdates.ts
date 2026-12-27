import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/** The relations of a product and the wildcards they hold: every principal, and every person for people-only permissions. */
const PRODUCT_SUBJECTS = [
  { relation: "principal", type: "user" },
  { relation: "principal", type: "service_account" },
  { relation: "person", type: "user" },
] as const;

/**
 * The relationships that make every user and service account a
 * `principal` of each known product, and every user a `person` of it,
 * which a tenant reaches while it has the product enabled through
 * `enabled_<namespace>`.
 *
 * @param products - Every configured product; those without a known manifest are skipped.
 * @returns The `touch` updates of those relationships.
 */
export function toProductPrincipalUpdates(products: readonly IRegisteredProduct[]): IRelationshipUpdate[] {
  return products
    .filter((product) => product.manifest !== undefined)
    .flatMap((product) =>
      PRODUCT_SUBJECTS.map(({ relation, type }) => ({
        operation: "touch" as const,
        relationship: {
          resource: { type: "product", id: product.slug },
          relation,
          subject: { type, id: "*" },
        },
      })),
    );
}
