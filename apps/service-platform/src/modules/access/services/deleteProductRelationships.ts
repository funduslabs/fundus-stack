import { readRelationships, writeRelationships } from "@fundusstack/authz";
import { assertTenantPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductRelationshipFilterInput } from "../interfaces/ProductRelationshipFilterInput.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * Deletes every relationship of a definition that matches the filters and
 * whose resource belongs to the token's tenant, and returns the ZedToken of
 * the write. It needs `platform.write_relationships` (`403`
 * `permission_missing`) and a namespace the caller may write (`403`);
 * `filter[resourceType]` is required, so a call never empties a namespace
 * by accident. Relationships of the same type
 * in other tenants stay. With nothing to delete, an empty write still
 * yields a ZedToken.
 */
export async function deleteProductRelationships(
  context: RequestContext,
  input: ProductRelationshipFilterInput,
): Promise<string> {
  await assertTenantPermission(context, { permission: "platform.write_relationships" });
  const namespaces = await writableNamespacesOf(context);
  const { query } = input;
  assertOwnNamespace({ namespaces, types: [query["filter[resourceType]"]] });
  const subject =
    query["filter[subject]"] === undefined ? undefined : toSubjectReference(query["filter[subject]"]);
  return askSpiceDb(async () => {
    const matching = unwrapSpiceDb(
      await readRelationships(context, {
        filter: {
          resourceType: query["filter[resourceType]"],
          ...(query["filter[resourceId]"] === undefined ? {} : { resourceId: query["filter[resourceId]"] }),
          ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
          ...(subject === undefined ? {} : { subject }),
        },
        consistency: { kind: "full" },
      }),
    );
    const inTenant = await subjectsInTenant(context, {
      subjects: matching.map((relationship) => relationship.resource),
      consistency: { kind: "full" },
    });
    const doomed = matching.filter((_relationship, index) => inTenant[index] === true);
    const batches = Array.from(
      { length: Math.max(1, Math.ceil(doomed.length / BATCH_SIZE)) },
      (_batch, index) => doomed.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
    );
    let zedToken = "";
    for (const batch of batches) {
      zedToken = unwrapSpiceDb(
        await writeRelationships(context, {
          updates: batch.map((relationship) => ({ operation: "delete" as const, relationship })),
        }),
      );
    }
    return zedToken;
  });
}
