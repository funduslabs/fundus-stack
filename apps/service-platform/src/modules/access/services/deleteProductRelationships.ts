import { type ReadRelationshipsFilter, readRelationships, writeRelationships } from "@fundusstack/authz";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ProductRelationshipFilterInput } from "../interfaces/ProductRelationshipFilterInput.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * Deletes every relationship of a definition that matches the filters and
 * whose resource belongs to the token's tenant, and returns the ZedToken of
 * the write. It needs `platform.write_relationships` (`403`
 * `permission_missing`) and a namespace the caller may write (`403`);
 * `filter[resourceType]` is required, so a call never empties a namespace
 * by accident. Relationships of the same type
 * in other tenants stay. A type of a customer service
 * (`x-invoices/invoice`) deletes among the `customer_resource` objects of
 * the tenant, and never their `tenant` links, which the platform keeps.
 * With nothing to delete, an empty write still yields a ZedToken.
 */
export async function deleteProductRelationships(
  context: RequestContext,
  input: ProductRelationshipFilterInput,
): Promise<string> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.write_relationships" }));
  const namespaces = await writableNamespacesOf(context);
  const { query } = input;
  assertOwnNamespace({ namespaces, types: [query["filter[resourceType]"]] });
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const subject =
    query["filter[subject]"] === undefined
      ? undefined
      : toInternalObject({ tenantId, object: toSubjectReference(query["filter[subject]"]) });
  const customerType = customerResourceTypeOf(query["filter[resourceType]"]);
  const prefix =
    customerType === undefined ? undefined : customerResourcePrefixOf({ tenantId, ...customerType });
  const resourceId = query["filter[resourceId]"];
  const ids = idFilterOf(prefix, resourceId);
  return askSpiceDb(async () => {
    const read = unwrapSpiceDb(
      await readRelationships(context, {
        filter: {
          resourceType: prefix === undefined ? query["filter[resourceType]"] : "customer_resource",
          ...ids,
          ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
          ...(subject === undefined ? {} : { subject }),
        },
        consistency: { kind: "full" },
      }),
    );
    const matching =
      prefix === undefined ? read : read.filter((relationship) => relationship.relation !== "tenant");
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

/** The resource id part of the filter: the one resource, else every resource below the prefix of a customer service. */
function idFilterOf(
  prefix: string | undefined,
  resourceId: string | undefined,
): Pick<ReadRelationshipsFilter, "resourceId" | "resourceIdPrefix"> {
  if (resourceId !== undefined) return { resourceId: `${prefix ?? ""}${resourceId}` };
  return prefix === undefined ? {} : { resourceIdPrefix: prefix };
}
