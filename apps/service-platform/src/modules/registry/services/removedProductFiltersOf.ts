import type { IRelationshipFilter } from "@fundusstack/server-sdk/spicedb";
import type { IRemovedProduct } from "../interfaces/IRemovedProduct.ts";

/**
 * Which relationships go with a removed product: those of its definitions
 * (`<namespace>/…`), `tenant#enabled_<namespace>`, its permissions given
 * directly (`tenant#assigned_<permission>`) or contained in a role
 * (`role#<permission>`), its `product_namespace`, and, when its slug is
 * known, its `product` and what its service account is in the tenants. The
 * permissions are read from the stored schema, where each names the
 * `enabled_<namespace>` it needs: a prefix of their names would not tell
 * `a.b_c` from `a-b.c`.
 *
 * @param stored - The schema SpiceDB has now.
 * @param product - The removed product.
 * @returns The filters of the relationships to delete.
 */
export function removedProductFiltersOf(stored: string, product: IRemovedProduct): IRelationshipFilter[] {
  const { namespace, slug } = product;
  const definitions = stored.matchAll(new RegExp(`^definition (${namespace}/\\w+)`, "gmu"));
  const permissions = stored.matchAll(
    new RegExp(`^\\s*permission (\\w+) = .*\\benabled_${namespace}->`, "gmu"),
  );
  return [
    ...[...definitions].map(([, definition = ""]) => ({ resourceType: definition })),
    { resourceType: "tenant", relation: `enabled_${namespace}` },
    ...[...permissions].flatMap(([, permission = ""]) => [
      { resourceType: "tenant", relation: `assigned_${permission}` },
      { resourceType: "role", relation: permission },
    ]),
    { resourceType: "product_namespace", resourceId: namespace },
    ...(slug === undefined
      ? []
      : [
          { resourceType: "product", resourceId: slug },
          ...["member", "service"].map((relation) => ({
            resourceType: "tenant",
            relation,
            subject: { type: "service_account", id: slug },
          })),
        ]),
  ];
}
