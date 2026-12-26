import {
  type IReadRelationshipsFilter,
  readRelationships,
  type IRelationship,
  writeRelationships,
} from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteRelationshipsQuery } from "../interfaces/IDeleteRelationshipsQuery.ts";
import type { IDeleteProductRelationshipsArgs } from "../interfaces/IDeleteProductRelationshipsArgs.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { writableNamespacesOf } from "./writableNamespacesOf.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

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
 *
 * @param context - The request.
 * @param input - The validated filters.
 * @returns The ZedToken of the write, or why nothing was deleted.
 */
export async function deleteProductRelationships(
  context: IRequestContext,
  input: IDeleteProductRelationshipsArgs,
): Promise<IResult<string, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.write_relationships" });
  if (!permitted.isOk) return permitted;
  const namespaces = await writableNamespacesOf(context);
  if (!namespaces.isOk) return namespaces;
  const { query } = input;
  const own = assertOwnNamespace({ namespaces: namespaces.value, types: [query["filter[resourceType]"]] });
  if (!own.isOk) return own;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const filter = readFilterOf(query, tenant.value.id);
  const read = await readRelationships(useSpiceDb(), { filter, consistency: { kind: "full" } });
  if (!read.isOk) return err(spiceDbQuestionError(read.error));
  const matching =
    customerResourceTypeOf(query["filter[resourceType]"]) !== undefined
      ? read.value.filter((relationship) => relationship.relation !== "tenant")
      : read.value;
  const inTenant = await subjectsInTenant(context, {
    subjects: matching.map((relationship) => relationship.resource),
    consistency: { kind: "full" },
  });
  if (!inTenant.isOk) return inTenant;
  return deleteInBatches(matching.filter((_relationship, index) => inTenant.value[index] === true));
}

/** The SpiceDB filter of the query in the tenant. */
function readFilterOf(query: IDeleteRelationshipsQuery, tenantId: string): IReadRelationshipsFilter {
  const subject =
    query["filter[subject]"] === undefined
      ? undefined
      : toInternalObject({ tenantId, object: toSubjectReference(query["filter[subject]"]) });
  const customerType = customerResourceTypeOf(query["filter[resourceType]"]);
  const prefix =
    customerType === undefined ? undefined : customerResourcePrefixOf({ tenantId, ...customerType });
  return {
    resourceType: prefix === undefined ? query["filter[resourceType]"] : "customer_resource",
    ...idFilterOf(prefix, query["filter[resourceId]"]),
    ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
    ...(subject === undefined ? {} : { subject }),
  };
}

/** Deletes the relationships in writes of at most `BATCH_SIZE`, at least one, and returns the ZedToken of the last. */
async function deleteInBatches(doomed: readonly IRelationship[]): Promise<IResult<string, IRequestError>> {
  let zedToken = "";
  for (let start = 0; start === 0 || start < doomed.length; start += BATCH_SIZE) {
    const written = await writeRelationships(useSpiceDb(), {
      updates: doomed
        .slice(start, start + BATCH_SIZE)
        .map((relationship) => ({ operation: "delete" as const, relationship })),
    });
    if (!written.isOk) return err(spiceDbQuestionError(written.error));
    zedToken = written.value;
  }
  return ok(zedToken);
}

/** The resource id part of the filter: the one resource, else every resource below the prefix of a customer service. */
function idFilterOf(
  prefix: string | undefined,
  resourceId: string | undefined,
): Pick<IReadRelationshipsFilter, "resourceId" | "resourceIdPrefix"> {
  if (resourceId !== undefined) return { resourceId: `${prefix ?? ""}${resourceId}` };
  return prefix === undefined ? {} : { resourceIdPrefix: prefix };
}
