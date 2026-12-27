import type { IRelationship } from "@fundusstack/server-sdk/spicedb";

/**
 * Every user and service account is a principal of the product, reached while
 * the product is enabled for the organisation.
 *
 * @param slug - The slug of the product.
 * @returns The wildcard relationships of its principals.
 */
export function productPrincipalsOf(slug: string): IRelationship[] {
  return ["user", "service_account"].map((type) => ({
    resource: { type: "product", id: slug },
    relation: "principal",
    subject: { type, id: "*" },
  }));
}
