import type { IRelationshipUpdate } from "@fundusstack/authz";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";

/**
 * The relationships that say which namespace each service writes:
 * `product_namespace:<namespace>#writer@service_account:<slug>`.
 */
export function toNamespaceWriterUpdates(products: readonly RegisteredProduct[]): IRelationshipUpdate[] {
  return products.map((product) => ({
    operation: "touch" as const,
    relationship: {
      resource: { type: "product_namespace", id: product.namespace },
      relation: "writer",
      subject: { type: "service_account", id: product.slug },
    },
  }));
}
