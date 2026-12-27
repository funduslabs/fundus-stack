import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * The relationships that say which namespace each service writes:
 * `product_namespace:<namespace>#writer@service_account:<slug>`.
 *
 * @param products - Every configured product.
 * @returns One `touch` update per product.
 */
export function toNamespaceWriterUpdates(products: readonly IRegisteredProduct[]): IRelationshipUpdate[] {
  return products.map((product) => ({
    operation: "touch" as const,
    relationship: {
      resource: { type: "product_namespace", id: product.namespace },
      relation: "writer",
      subject: { type: "service_account", id: product.slug },
    },
  }));
}
