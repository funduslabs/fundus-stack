import { readSchema, spiceDbPermissionNameOf, type StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { catalogPermissions } from "../../../services/catalogPermissions.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { ProductAccessInput } from "../../../interfaces/ProductAccessInput.ts";
import type { TenantLinks } from "../interfaces/TenantLinks.ts";
import { deleteProductPermissionRows } from "../repositories/deleteProductPermissionRows.ts";
import { listProductPermissionIds } from "../repositories/listProductPermissionIds.ts";
import { listRoleIds } from "../repositories/listRoleIds.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { deleteMatchingRelationships } from "./deleteMatchingRelationships.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";
import { readTenantLinks } from "./readTenantLinks.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Deletes for good what the transaction's tenant holds of a product's
 * permissions and relationships, for the final deletion of its data: the
 * product's permissions in the tenant's roles and given to its subjects, and
 * every relationship of the product's definitions whose resource is an object
 * of the tenant, or whose subject is one while the resource is no other
 * tenant's. The permissions, relationships and data of other products and of
 * the platform stay, as do the objects of other tenants. The `tenant`
 * relationships are deleted last, so a run that fails half-way finds the same
 * objects again.
 *
 * @param context - The application.
 * @param input - The transaction of the tenant and the product.
 * @returns Nothing, or `500` `internal` when a call of SpiceDB fails (`spiceDbFailure`); the rows then stay.
 */
export async function deleteProductAccess(
  context: ApplicationContext,
  input: ProductAccessInput,
): Promise<IResult<void, RequestError>> {
  const { transaction, product } = input;
  const { tenantId } = transaction;
  const schema = await readSchema(context);
  if (!schema.isOk) return err(spiceDbFailure(schema.error));
  const types = definitionNamesOf(schema.value);
  const names = await permissionNamesOf(context, input);
  const assigned = new Set([...names].map((name) => `assigned_${name}`));
  const ofTenant = await deleteMatchingRelationships(context, {
    filter: { resourceType: "tenant", resourceId: tenantId },
    isDoomed: (relationship) => assigned.has(relationship.relation),
  });
  if (!ofTenant.isOk) return ofTenant;
  const roles = new Set(await listRoleIds(transaction));
  const ofRoles = await deleteMatchingRelationships(context, {
    filter: { resourceType: "role" },
    isDoomed: ({ resource, relation }) => roles.has(resource.id) && names.has(relation),
  });
  if (!ofRoles.isOk) return ofRoles;
  const tenantLinks = await readTenantLinks(context, { tenantId, types });
  if (!tenantLinks.isOk) return tenantLinks;
  const namespace = `${product.namespace}/`;
  for (const type of types.filter((name) => name.startsWith(namespace))) {
    const deleted = await deleteMatchingRelationships(context, {
      filter: { resourceType: type },
      isDoomed: (relationship) => isOfTenant(tenantLinks.value, relationship),
    });
    if (!deleted.isOk) return deleted;
  }
  const links = tenantLinks.value.links.filter((link) => link.resource.type.startsWith(namespace));
  const unlinked = await deleteRelationshipBatches(context, links);
  if (!unlinked.isOk) return unlinked;
  await deleteProductPermissionRows(transaction, { product: product.slug });
  return ok(undefined);
}

/** The exact SpiceDB names of the product's permissions: a prefix of them would not tell `a.b_c` from `a-b.c`. */
async function permissionNamesOf(
  context: ApplicationContext,
  input: ProductAccessInput,
): Promise<Set<string>> {
  const slug = input.product.slug;
  return new Set(
    [
      ...(await listProductPermissionIds(input.transaction, { product: slug })),
      ...catalogPermissions(useProductRegistry())
        .filter((permission) => permission.product === slug)
        .map((permission) => permission.id),
    ].map((id) => spiceDbPermissionNameOf(id)),
  );
}

/** Whether a relationship of a product's definition goes with the tenant: not a `tenant` link, and of an object of the tenant. */
function isOfTenant(tenantLinks: TenantLinks, { resource, relation, subject }: StoredRelationship): boolean {
  if (relation === "tenant" && subject.type === "tenant") return false;
  const key = `${resource.type}:${resource.id}`;
  return (
    tenantLinks.owned.has(key) ||
    (tenantLinks.owned.has(`${subject.type}:${subject.id}`) && !tenantLinks.foreign.has(key))
  );
}
