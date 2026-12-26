import { readSchema } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { IDeleteTenantRelationshipsArgs } from "../../../interfaces/IDeleteTenantRelationshipsArgs.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { deleteMatchingRelationships } from "./deleteMatchingRelationships.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";
import { readTenantLinks } from "./readTenantLinks.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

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
 * @param input - The tenant and the objects known to be its.
 * @returns Nothing, or `500` `internal` when a call of SpiceDB fails (`spiceDbFailure`).
 */
export async function deleteTenantRelationships(
  input: IDeleteTenantRelationshipsArgs,
): Promise<IResult<void, IRequestError>> {
  const { tenantId } = input;
  const schema = await readSchema(useSpiceDb());
  if (!schema.isOk) return err(spiceDbFailure(schema.error));
  const types = definitionNamesOf(schema.value);
  const tenantLinks = await readTenantLinks({ tenantId, types });
  if (!tenantLinks.isOk) return tenantLinks;
  const owned = new Set([
    ...tenantLinks.value.owned,
    ...input.objects.map((object) => `${object.type}:${object.id}`),
  ]);
  for (const type of types) {
    const deleted = await deleteMatchingRelationships({
      filter: { resourceType: type },
      isDoomed: ({ resource, relation, subject }) =>
        !(relation === "tenant" && subject.type === "tenant") &&
        (owned.has(`${resource.type}:${resource.id}`) || owned.has(`${subject.type}:${subject.id}`)),
    });
    if (!deleted.isOk) return deleted;
  }
  return deleteRelationshipBatches(tenantLinks.value.links);
}
