import { readSchema } from "@fundusstack/authz";
import { err, type IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantRelationshipsInput } from "../../../interfaces/TenantRelationshipsInput.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { deleteMatchingRelationships } from "./deleteMatchingRelationships.ts";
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
 * objects again. A failed call of SpiceDB is returned, so the rows of the
 * tenant are never deleted over relationships that stayed.
 *
 * @param context - The application.
 * @param input - The tenant and the objects known to be its.
 * @returns Nothing, or `500` `internal` when a call of SpiceDB fails (`spiceDbFailure`).
 */
export async function deleteTenantRelationships(
  context: ApplicationContext,
  input: TenantRelationshipsInput,
): Promise<IResult<void, RequestError>> {
  const { tenantId } = input;
  const schema = await readSchema(context);
  if (!schema.isOk) return err(spiceDbFailure(schema.error));
  const types = definitionNamesOf(schema.value);
  const tenantLinks = await readTenantLinks(context, { tenantId, types });
  if (!tenantLinks.isOk) return tenantLinks;
  const owned = new Set([
    ...tenantLinks.value.owned,
    ...input.objects.map((object) => `${object.type}:${object.id}`),
  ]);
  for (const type of types) {
    const deleted = await deleteMatchingRelationships(context, {
      filter: { resourceType: type },
      isDoomed: ({ resource, relation, subject }) =>
        !(relation === "tenant" && subject.type === "tenant") &&
        (owned.has(`${resource.type}:${resource.id}`) || owned.has(`${subject.type}:${subject.id}`)),
    });
    if (!deleted.isOk) return deleted;
  }
  return deleteRelationshipBatches(context, tenantLinks.value.links);
}
