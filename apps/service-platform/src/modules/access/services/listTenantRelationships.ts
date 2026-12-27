import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IListPage, IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListTenantRelationshipsArgs } from "../interfaces/IListTenantRelationshipsArgs.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import { toExternalObject } from "./toExternalObject.ts";
import { toInternalFilter } from "./toInternalFilter.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";
import { readShownRelationships } from "./readShownRelationships.ts";
import { relationshipFilterOf } from "./relationshipFilterOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";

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
 *
 * @param context - The request.
 * @param input - The query and the `Fundus-Consistency` of the request.
 * @returns The page of relationships, or why it could not be read.
 */
export async function listTenantRelationships(
  context: IRequestContext,
  input: IListTenantRelationshipsArgs,
): Promise<IResult<IListPage<IRelationship>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.read_relationships" });
  if (!permitted.isOk) return permitted;
  const namespaces = await readableNamespacesOf(context);
  if (!namespaces.isOk) return namespaces;
  const asked = relationshipFilterOf(input.query);
  if (namespaces.value !== undefined && asked.resourceType !== undefined) {
    const own = assertOwnNamespace({ namespaces: namespaces.value, types: [asked.resourceType] });
    if (!own.isOk) return own;
  }
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const consistency = consistencyOf(input.consistency);
  const shown = await readShownRelationships({
    filter: toInternalFilter({ tenantId, filter: asked }),
    consistency,
    tenantId,
    ...(namespaces.value === undefined ? {} : { namespaces: namespaces.value }),
  });
  if (!shown.isOk) return shown;
  const inTenant = await subjectsInTenant(context, {
    subjects: shown.value.map((relationship) => relationship.resource),
    consistency,
  });
  if (!inTenant.isOk) return inTenant;
  const relationships = shown.value
    .filter((_relationship, index) => inTenant.value[index] === true)
    .map((relationship) => ({
      ...relationship,
      resource: toExternalObject(relationship.resource),
      subject: toExternalObject(relationship.subject),
    }));
  return pageByIdentifier({ items: relationships, idOf: keyOf, query: input.query });
}

/** The namespaces the caller may read: every one (`undefined`) with `platform.view_access`, else those it may write. */
async function readableNamespacesOf(
  context: IRequestContext,
): Promise<IResult<string[] | undefined, IRequestError>> {
  const viewsAccess = await hasTenantPermission(context, { permission: "platform.view_access" });
  if (!viewsAccess.isOk) return viewsAccess;
  return viewsAccess.value ? ok(undefined) : writableNamespacesOf(context);
}

/** The identifier of a relationship, its sort key and cursor: `resource#relation@subject`. */
function keyOf(relationship: IRelationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
