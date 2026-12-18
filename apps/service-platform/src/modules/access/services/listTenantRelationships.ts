import { readRelationships, type StoredRelationship } from "@fundusstack/authz";
import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { RelationshipsQueryInput } from "../interfaces/RelationshipsQueryInput.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import { toExternalObject } from "./toExternalObject.ts";
import { toInternalFilter } from "./toInternalFilter.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";
import { readMatchingRelationships } from "./readMatchingRelationships.ts";
import { relationshipFilterOf } from "./relationshipFilterOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the relationships of the organization that match the filters,
 * sorted and paged by `resource#relation@subject`: those whose resource is
 * the tenant or belongs to it. It needs `platform.read_relationships`
 * (`403` `permission_missing`). With `platform.view_access` the caller reads
 * every namespace, the base schema included; without it only the namespaces
 * it may write (`403` for another), the account of a customer service the
 * resources of its slug. The resources of customer services are shown as
 * the service names them (`x-invoices/invoice:42`), without the `tenant`
 * links the platform keeps for them.
 */
export async function listTenantRelationships(
  context: RequestContext,
  input: RelationshipsQueryInput,
): Promise<ListPage<StoredRelationship>> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.read_relationships" }));
  const namespaces = orThrowHttpError(
    await hasTenantPermission(context, { permission: "platform.view_access" }),
  )
    ? undefined
    : await writableNamespacesOf(context);
  const asked = relationshipFilterOf(input.query);
  if (namespaces !== undefined && asked.resourceType !== undefined) {
    assertOwnNamespace({ namespaces, types: [asked.resourceType] });
  }
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const filter = toInternalFilter({ tenantId, filter: asked });
  const consistency = consistencyOf(input.consistency);
  const relationships = await askSpiceDb(async () => {
    const read = await readMatchingRelationships(context, {
      filter,
      consistency,
      ...(namespaces === undefined ? {} : { namespaces }),
    });
    // A caller limited to its namespaces reads the resources of its customer service only below their prefix.
    const ofCustomerServices =
      namespaces === undefined || filter.resourceType !== undefined
        ? []
        : await Promise.all(
            namespaces.filter(isCustomerServiceSlug).map(async (slug) =>
              unwrapSpiceDb(
                await readRelationships(context, {
                  filter: {
                    ...filter,
                    resourceType: "customer_resource",
                    resourceIdPrefix: customerResourcePrefixOf({ tenantId, slug }),
                  },
                  consistency,
                }),
              ),
            ),
          );
    const shown = [...read, ...ofCustomerServices.flat()].filter(
      ({ resource, relation }) => !(resource.type === "customer_resource" && relation === "tenant"),
    );
    const inTenant = await subjectsInTenant(context, {
      subjects: shown.map((relationship) => relationship.resource),
      consistency,
    });
    return shown
      .filter((_relationship, index) => inTenant[index] === true)
      .map((relationship) => ({
        ...relationship,
        resource: toExternalObject(relationship.resource),
        subject: toExternalObject(relationship.subject),
      }));
  });
  return pageByIdentifier({ items: relationships, idOf: keyOf, query: input.query });
}

/** The identifier of a relationship, its sort key and cursor: `resource#relation@subject`. */
function keyOf(relationship: StoredRelationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
