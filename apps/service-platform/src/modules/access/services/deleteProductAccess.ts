import { readRelationships, readSchema, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { StoredRelationship } from "@fundusstack/authz";
import { catalogPermissions } from "../../../shared/authorization/catalogPermissions.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ProductAccessInput } from "../../../interfaces/ProductAccessInput.ts";
import { deleteProductPermissionRows } from "../repositories/deleteProductPermissionRows.ts";
import { listProductPermissionIds } from "../repositories/listProductPermissionIds.ts";
import { listRoleIds } from "../repositories/listRoleIds.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";
import { readTenantLinks } from "./readTenantLinks.ts";

/**
 * Deletes for good what the transaction's tenant holds of a product's
 * permissions and relationships, for the final deletion of its data: the
 * product's permissions in the tenant's roles and given to its subjects, and
 * every relationship of the product's definitions whose resource is an object
 * of the tenant, or whose subject is one while the resource is no other
 * tenant's. The permissions, relationships and data of other products and of
 * the platform stay, as do the objects of other tenants. The `tenant`
 * relationships are deleted last, so a run that fails half-way finds the same
 * objects again. Throws when a call of SpiceDB fails.
 */
export async function deleteProductAccess(
  context: ApplicationContext,
  input: ProductAccessInput,
): Promise<void> {
  const { transaction, product } = input;
  const { tenantId } = transaction;
  const types = definitionNamesOf(unwrapSpiceDb(await readSchema(context)));
  // The exact SpiceDB names: a prefix of them would not tell `a.b_c` from `a-b.c`.
  const names = new Set(
    [
      ...(await listProductPermissionIds(transaction, { product: product.slug })),
      ...catalogPermissions(context)
        .filter((permission) => permission.product === product.slug)
        .map((permission) => permission.id),
    ].map((id) => spiceDbPermissionNameOf(id)),
  );
  const assigned = new Set([...names].map((name) => `assigned_${name}`));
  const ofTenant = await relationshipsOf(context, { resourceType: "tenant", resourceId: tenantId });
  await deleteRelationshipBatches(
    context,
    ofTenant.filter((relationship) => assigned.has(relationship.relation)),
  );
  const roles = new Set(await listRoleIds(transaction));
  const ofRoles = await relationshipsOf(context, { resourceType: "role" });
  await deleteRelationshipBatches(
    context,
    ofRoles.filter(({ resource, relation }) => roles.has(resource.id) && names.has(relation)),
  );
  const { links, owned, foreign } = await readTenantLinks(context, { tenantId, types });
  const namespace = `${product.namespace}/`;
  for (const type of types.filter((name) => name.startsWith(namespace))) {
    const relationships = await relationshipsOf(context, { resourceType: type });
    await deleteRelationshipBatches(
      context,
      relationships.filter(({ resource, relation, subject }) => {
        if (relation === "tenant" && subject.type === "tenant") return false;
        const key = `${resource.type}:${resource.id}`;
        return owned.has(key) || (owned.has(`${subject.type}:${subject.id}`) && !foreign.has(key));
      }),
    );
  }
  await deleteRelationshipBatches(
    context,
    links.filter((link) => link.resource.type.startsWith(namespace)),
  );
  await deleteProductPermissionRows(transaction, { product: product.slug });
}

/** Every relationship of a definition, or of one of its objects, read at full consistency. */
async function relationshipsOf(
  context: ApplicationContext,
  filter: { readonly resourceType: string; readonly resourceId?: string },
): Promise<StoredRelationship[]> {
  return unwrapSpiceDb(await readRelationships(context, { filter, consistency: { kind: "full" } }));
}
