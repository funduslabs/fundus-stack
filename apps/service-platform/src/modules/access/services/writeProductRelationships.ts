import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IWriteProductRelationshipsArgs } from "../interfaces/IWriteProductRelationshipsArgs.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { invalidRequestError } from "./invalidRequestError.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";
import { writeTenantRelationships } from "./writeTenantRelationships.ts";

/**
 * Applies a batch of relationship updates atomically and returns the
 * ZedToken of the write. It needs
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
 *
 * @param context - The request.
 * @param input - The batch of the request document.
 * @returns The ZedToken of the write, or why nothing was written.
 */
export async function writeProductRelationships(
  context: IRequestContext,
  input: IWriteProductRelationshipsArgs,
): Promise<IResult<string, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.write_relationships" });
  if (!permitted.isOk) return permitted;
  const namespaces = await writableNamespacesOf(context);
  if (!namespaces.isOk) return namespaces;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const asked = askedUpdatesOf(input);
  const own = assertOwnNamespace({ namespaces: namespaces.value, types: namespaceTypesOf(asked) });
  if (!own.isOk) return own;
  const notLinked = assertNoCustomerTenantLink(asked);
  if (!notLinked.isOk) return notLinked;
  const updates: IRelationshipUpdate[] = asked.map(({ operation, relationship }) => ({
    operation,
    relationship: {
      ...relationship,
      resource: toInternalObject({ tenantId, object: relationship.resource }),
      subject: toInternalObject({ tenantId, object: relationship.subject }),
    },
  }));
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (tenantLinks.some(({ relationship }) => !namesTenant(relationship.subject, tenantId)))
    return err(permissionNotHeldError("A tenant relation must name the organization of the token."));
  const joining = new Set(
    tenantLinks
      .filter((update) => update.operation !== "delete")
      .map(({ relationship }) => `${relationship.resource.type}:${relationship.resource.id}`),
  );
  return writeTenantRelationships(context, { updates, joining, tenantId });
}

/** The updates of the request document, with the objects as the authorisation API names them. */
function askedUpdatesOf(input: IWriteProductRelationshipsArgs): IRelationshipUpdate[] {
  return input.batch.updates.map((update) => ({
    operation: update.operation,
    relationship: {
      resource: toObjectReference(update.relationship.resource),
      relation: update.relationship.relation,
      subject: toSubjectReference(update.relationship.subject),
    },
  }));
}

/** The types the caller must own: every resource type, and the subject types of customer services. */
function namespaceTypesOf(asked: readonly IRelationshipUpdate[]): string[] {
  return asked.flatMap(({ relationship }) => [
    relationship.resource.type,
    ...(customerResourceTypeOf(relationship.subject.type) === undefined ? [] : [relationship.subject.type]),
  ]);
}

/**
 * Refuses a `tenant` relation of a resource of a customer service, which
 * the platform links to the organization itself (`400`).
 *
 * @param asked - The updates of the request document.
 * @returns Nothing, or the refusal.
 */
function assertNoCustomerTenantLink(asked: readonly IRelationshipUpdate[]): IResult<void, IRequestError> {
  const customerTenant = asked.find(
    ({ relationship }) =>
      relationship.relation === "tenant" && customerResourceTypeOf(relationship.resource.type) !== undefined,
  );
  if (customerTenant === undefined) return ok(undefined);
  return err(
    invalidRequestError(
      `The platform links ${customerTenant.relationship.resource.type} to the organization itself.`,
    ),
  );
}

/**
 * Whether a subject is the tenant of the token.
 *
 * @param subject - The subject of a `tenant` relation.
 * @param tenantId - The tenant of the token.
 * @returns Whether it names that tenant.
 */
function namesTenant(subject: IRelationshipUpdate["relationship"]["subject"], tenantId: string): boolean {
  return subject.type === "tenant" && subject.id === tenantId;
}
