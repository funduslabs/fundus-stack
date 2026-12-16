import { readRelationships, writeRelationships } from "@fundusstack/authz";
import type { RelationshipUpdate } from "@fundusstack/authz";
import { assertTenantPermission, permissionNotHeldError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ProductRelationshipsInput } from "../interfaces/ProductRelationshipsInput.ts";
import { toObjectReference } from "../mappers/toObjectReference.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { assertTenantObjects } from "./assertTenantObjects.ts";
import { relationshipConflictError } from "./relationshipConflictError.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";

/**
 * Applies a batch of relationship updates atomically and returns the
 * ZedToken of the write (ADR G-0012 §6.3, §6.5). It needs
 * `platform.write_relationships` (`403` `permission_missing`), and writes
 * only resources of the namespaces the caller may write
 * (`writableNamespacesOf`), and only in the token's tenant: a `tenant`
 * relation must name it, subjects must belong to it, and every other resource
 * must belong to it already or be given to it in the same batch (`403`). A
 * `create` of an existing relationship fails the whole batch (`409` `conflict`); unknown types or
 * relations are `400`.
 */
export async function writeProductRelationships(
  context: RequestContext,
  input: ProductRelationshipsInput,
): Promise<string> {
  await assertTenantPermission(context, { permission: "platform.write_relationships" });
  const namespaces = await writableNamespacesOf(context);
  const tenantId = requestTenantOf(context).id;
  const updates: RelationshipUpdate[] = input.batch.updates.map((update) => ({
    operation: update.operation,
    relationship: {
      resource: toObjectReference(update.relationship.resource),
      relation: update.relationship.relation,
      subject: toSubjectReference(update.relationship.subject),
    },
  }));
  assertOwnNamespace({ namespaces, types: updates.map((update) => update.relationship.resource.type) });
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (
    tenantLinks.some(
      ({ relationship }) => relationship.subject.type !== "tenant" || relationship.subject.id !== tenantId,
    )
  ) {
    throw permissionNotHeldError("A tenant relation must name the organization of the token.");
  }
  const joining = new Set(
    tenantLinks
      .filter((update) => update.operation !== "delete")
      .map(({ relationship }) => `${relationship.resource.type}:${relationship.resource.id}`),
  );
  return askSpiceDb(async () => {
    for (const key of joining) {
      const resource = toObjectReference(key);
      const owners = unwrapSpiceDb(
        await readRelationships(context, {
          filter: { resourceType: resource.type, resourceId: resource.id, relation: "tenant" },
          consistency: { kind: "full" },
        }),
      );
      if (owners.some((owner) => owner.subject.id !== tenantId)) {
        throw permissionNotHeldError(`${key} belongs to another organization.`);
      }
    }
    await assertTenantObjects(context, [
      ...updates
        .map((update) => update.relationship.resource)
        .filter((resource) => !joining.has(`${resource.type}:${resource.id}`)),
      ...updates
        .map((update) => update.relationship.subject)
        .filter((subject) => !joining.has(`${subject.type}:${subject.id}`)),
    ]);
    try {
      return unwrapSpiceDb(await writeRelationships(context, { updates }));
    } catch (error) {
      if (error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 409) {
        throw relationshipConflictError();
      }
      throw error;
    }
  });
}
