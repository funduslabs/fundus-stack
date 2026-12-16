import type { StoredRelationship } from "@fundusstack/authz";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission, hasTenantPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RelationshipsQueryInput } from "../interfaces/RelationshipsQueryInput.ts";
import { formatSubjectReference } from "../mappers/formatSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";
import { readMatchingRelationships } from "./readMatchingRelationships.ts";
import { relationshipFilterOf } from "./relationshipFilterOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";

/**
 * Lists the relationships of the organization that match the filters,
 * sorted and paged by `resource#relation@subject`: those whose resource is
 * the tenant or belongs to it. It needs `platform.read_relationships`
 * (`403` `permission_missing`). With `platform.view_access` the caller reads
 * every namespace, the base schema included; without it only the namespaces
 * it may write (`403` for another).
 */
export async function listTenantRelationships(
  context: RequestContext,
  input: RelationshipsQueryInput,
): Promise<ListPage<StoredRelationship>> {
  await assertTenantPermission(context, { permission: "platform.read_relationships" });
  const namespaces = (await hasTenantPermission(context, { permission: "platform.view_access" }))
    ? undefined
    : await writableNamespacesOf(context);
  const filter = relationshipFilterOf(input.query);
  if (namespaces !== undefined && filter.resourceType !== undefined) {
    assertOwnNamespace({ namespaces, types: [filter.resourceType] });
  }
  const consistency = consistencyOf(input.consistency);
  const relationships = await askSpiceDb(async () => {
    const read = await readMatchingRelationships(context, {
      filter,
      consistency,
      ...(namespaces === undefined ? {} : { namespaces }),
    });
    const inTenant = await subjectsInTenant(context, {
      subjects: read.map((relationship) => relationship.resource),
      consistency,
    });
    return read.filter((_relationship, index) => inTenant[index] === true);
  });
  return pageByIdentifier({ items: relationships, idOf: keyOf, query: input.query });
}

/** The identifier of a relationship, its sort key and cursor: `resource#relation@subject`. */
function keyOf(relationship: StoredRelationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
