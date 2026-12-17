import { readRelationships, readSchema } from "@fundusstack/authz";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { TenantRelationshipsInput } from "../../../interfaces/TenantRelationshipsInput.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";
import { readTenantLinks } from "./readTenantLinks.ts";

/**
 * Deletes every relationship of a tenant for good, for its final deletion:
 * those of the tenant itself, and those whose resource or subject is an
 * object of it. An object is the tenant's when its relation `tenant` names
 * the tenant and no other one, or when it is one of `objects`; relationships
 * of what tenants share (a product, the service account of a service, a
 * wildcard) stay unless the other side is the tenant's. The `tenant`
 * relationships are deleted last, so a run that fails half-way finds the same
 * objects again. Throws when a call of SpiceDB fails, so the rows of the
 * tenant are never deleted over relationships that stayed.
 */
export async function deleteTenantRelationships(
  context: ApplicationContext,
  input: TenantRelationshipsInput,
): Promise<void> {
  const { tenantId } = input;
  const types = definitionNamesOf(unwrapSpiceDb(await readSchema(context)));
  const { links, owned: linked } = await readTenantLinks(context, { tenantId, types });
  const owned = new Set([...linked, ...input.objects.map((object) => `${object.type}:${object.id}`)]);
  for (const type of types) {
    const relationships = unwrapSpiceDb(
      await readRelationships(context, { filter: { resourceType: type }, consistency: { kind: "full" } }),
    );
    await deleteRelationshipBatches(
      context,
      relationships.filter(
        ({ resource, relation, subject }) =>
          !(relation === "tenant" && subject.type === "tenant") &&
          (owned.has(`${resource.type}:${resource.id}`) || owned.has(`${subject.type}:${subject.id}`)),
      ),
    );
  }
  await deleteRelationshipBatches(context, links);
}
