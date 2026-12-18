import { toHttpError } from "@fundusstack/server";
import { readRelationships, writeRelationships } from "@fundusstack/authz";
import type { RelationshipUpdate } from "@fundusstack/authz";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ProductRelationshipsInput } from "../interfaces/ProductRelationshipsInput.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { toCustomerTenantLinks } from "./toCustomerTenantLinks.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { invalidRequestError } from "./invalidRequestError.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { assertTenantObjects } from "./assertTenantObjects.ts";
import { relationshipConflictError } from "./relationshipConflictError.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Applies a batch of relationship updates atomically and returns the
 * ZedToken of the write (ADR G-0012 §6.3, §6.5). It needs
 * `platform.write_relationships` (`403` `permission_missing`), and writes
 * only resources of the namespaces the caller may write
 * (`writableNamespacesOf`), and only in the token's tenant: a `tenant`
 * relation must name it, subjects must belong to it, and every other resource
 * must belong to it already or be given to it in the same batch (`403`).
 * The account of a customer service writes the resources of its slug
 * (`x-invoices/invoice:42`, and only such resources as parents), which are
 * `customer_resource` objects of the token's tenant (`toInternalObject`);
 * the platform links them to the tenant itself, so their `tenant` relation
 * is `400`. A
 * `create` of an existing relationship fails the whole batch (`409` `conflict`); unknown types or
 * relations are `400`.
 */
export async function writeProductRelationships(
  context: RequestContext,
  input: ProductRelationshipsInput,
): Promise<string> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.write_relationships" }));
  const namespaces = await writableNamespacesOf(context);
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const asked: RelationshipUpdate[] = input.batch.updates.map((update) => ({
    operation: update.operation,
    relationship: {
      resource: toObjectReference(update.relationship.resource),
      relation: update.relationship.relation,
      subject: toSubjectReference(update.relationship.subject),
    },
  }));
  assertOwnNamespace({
    namespaces,
    types: asked.flatMap(({ relationship }) => [
      relationship.resource.type,
      ...(customerResourceTypeOf(relationship.subject.type) === undefined ? [] : [relationship.subject.type]),
    ]),
  });
  const customerTenant = asked.find(
    ({ relationship }) =>
      relationship.relation === "tenant" && customerResourceTypeOf(relationship.resource.type) !== undefined,
  );
  if (customerTenant !== undefined) {
    throw invalidRequestError(
      `The platform links ${customerTenant.relationship.resource.type} to the organization itself.`,
    );
  }
  const updates: RelationshipUpdate[] = asked.map(({ operation, relationship }) => ({
    operation,
    relationship: {
      ...relationship,
      resource: toInternalObject({ tenantId, object: relationship.resource }),
      subject: toInternalObject({ tenantId, object: relationship.subject }),
    },
  }));
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (
    tenantLinks.some(
      ({ relationship }) => relationship.subject.type !== "tenant" || relationship.subject.id !== tenantId,
    )
  ) {
    throw toHttpError(permissionNotHeldError("A tenant relation must name the organization of the token."));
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
        throw toHttpError(permissionNotHeldError(`${key} belongs to another organization.`));
      }
    }
    // The id of a customer_resource object names the token's tenant, so it belongs to it by construction.
    await assertTenantObjects(
      context,
      updates
        .flatMap((update) => [update.relationship.resource, update.relationship.subject])
        .filter(
          (object) => object.type !== "customer_resource" && !joining.has(`${object.type}:${object.id}`),
        ),
    );
    try {
      return unwrapSpiceDb(
        await writeRelationships(context, {
          updates: [...updates, ...toCustomerTenantLinks({ tenantId, updates })],
        }),
      );
    } catch (error) {
      if (error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 409) {
        throw relationshipConflictError();
      }
      throw error;
    }
  });
}
