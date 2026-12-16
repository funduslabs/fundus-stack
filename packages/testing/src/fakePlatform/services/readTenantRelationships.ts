import { readRelationships, type StoredRelationship } from "@fundusstack/authz";
import { definitionsOf } from "../mappers/definitionsOf.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import type { TenantRelationshipsInput } from "../interfaces/TenantRelationshipsInput.ts";
import { assertQueryPattern } from "./assertQueryPattern.ts";
import { assertOwnNamespace } from "./assertOwnNamespace.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * The relationships of the product's namespace that match the
 * `filter[resourceType|resourceId|relation|subject]` of a request and
 * whose resource belongs to the tenant. Without `filter[resourceType]`
 * every definition of the product's fragment is read.
 */
export async function readTenantRelationships(
  input: TenantRelationshipsInput,
): Promise<StoredRelationship[]> {
  const { state, query } = input;
  assertQueryPattern(query, { name: "filter[resourceType]", pattern: /^[a-z0-9_/]+$/u, required: false });
  const resourceType = query.get("filter[resourceType]");
  if (resourceType !== null) assertOwnNamespace({ namespace: state.namespace, types: [resourceType] });
  const resourceId = query.get("filter[resourceId]");
  const relation = query.get("filter[relation]");
  const subjectText = query.get("filter[subject]");
  const subject =
    subjectText === null ? undefined : parseSubjectReference(subjectText, { parameter: "filter[subject]" });
  const types =
    resourceType === null ? definitionsOf(state.manifest.schema, state.namespace) : [resourceType];
  const read: StoredRelationship[] = [];
  for (const type of types) {
    read.push(
      ...unwrapSpiceDb(
        await readRelationships(state, {
          filter: {
            resourceType: type,
            ...(resourceId === null ? {} : { resourceId }),
            ...(relation === null ? {} : { relation }),
            ...(subject === undefined ? {} : { subject }),
          },
          consistency: input.consistency,
        }),
      ),
    );
  }
  const inTenant = await objectsInTenant({
    state,
    tenantId: input.tenantId,
    objects: read.map((relationship) => relationship.resource),
    consistency: input.consistency,
  });
  return read.filter((_relationship, index) => inTenant[index] === true);
}
