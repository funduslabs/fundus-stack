import {
  hasTenantPermission,
  permissionNotHeldError,
  productOf,
} from "../../../shared/authorization/index.ts";
import type { StoredRelationship } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { namespaceOf } from "../../../shared/products/index.ts";
import type { IdPage } from "../interfaces/IdPage.ts";
import type { RelationshipsQueryInput } from "../interfaces/RelationshipsQueryInput.ts";
import { formatSubjectReference } from "../mappers/formatSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageOf } from "./pageOf.ts";
import { readMatchingRelationships } from "./readMatchingRelationships.ts";
import { relationshipFilterOf } from "./relationshipFilterOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Lists the relationships of the organization that match the filters,
 * sorted and paged by `resource#relation@subject`: those whose resource is
 * the tenant or belongs to it. Users need `platform.view_access` and then
 * read every namespace, the base schema included (`403` otherwise);
 * product principals read only their own namespace (`403` for another).
 */
export async function listTenantRelationships(
  context: RequestContext,
  input: RelationshipsQueryInput,
): Promise<IdPage<StoredRelationship>> {
  const product = productOf(context);
  const namespace = product === undefined ? undefined : namespaceOf(product);
  const filter = relationshipFilterOf(input.query);
  if (namespace !== undefined) {
    if (filter.resourceType !== undefined) assertOwnNamespace({ namespace, types: [filter.resourceType] });
  } else if (!(await hasTenantPermission(context, { permission: "platform.view_access" }))) {
    throw permissionNotHeldError("Reading relationships needs platform.view_access.");
  }
  const consistency = consistencyOf(input.consistency);
  const relationships = await askSpiceDb(async () => {
    const read = await readMatchingRelationships(context, {
      filter,
      consistency,
      ...(namespace === undefined ? {} : { namespace }),
    });
    const inTenant = await subjectsInTenant(context, {
      subjects: read.map((relationship) => relationship.resource),
      consistency,
    });
    return read.filter((_relationship, index) => inTenant[index] === true);
  });
  return pageOf({
    items: relationships.toSorted((left, right) => (keyOf(left) < keyOf(right) ? -1 : 1)),
    keyOf,
    size: input.query["page[size]"] ?? 100,
    after: input.query["page[after]"],
  });
}

/** The sort key and cursor value of a relationship: `resource#relation@subject`. */
function keyOf(relationship: StoredRelationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
