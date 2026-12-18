import { readRelationships, type StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { TenantRelationshipsInput } from "../interfaces/TenantRelationshipsInput.ts";
import { fragmentDefinitionsOf } from "../mappers/fragmentDefinitionsOf.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { checkOwnNamespace } from "./checkOwnNamespace.ts";
import { checkQueryPattern } from "./checkQueryPattern.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/**
 * The relationships of the product's namespace that match the
 * `filter[resourceType|resourceId|relation|subject]` of a request and
 * whose resource belongs to the tenant. Without `filter[resourceType]`
 * every definition of the product's fragment is read.
 */
export async function readTenantRelationships(
  input: TenantRelationshipsInput,
): Promise<IResult<StoredRelationship[], FakeError>> {
  const { state, query } = input;
  const pattern = checkQueryPattern(query, {
    name: "filter[resourceType]",
    pattern: /^[a-z0-9_/]+$/u,
    required: false,
  });
  if (!pattern.isOk) return pattern;
  const resourceType = query.get("filter[resourceType]");
  if (resourceType !== null) {
    const own = checkOwnNamespace({ namespace: state.namespace, types: [resourceType] });
    if (!own.isOk) return own;
  }
  const resourceId = query.get("filter[resourceId]");
  const relation = query.get("filter[relation]");
  const subjectText = query.get("filter[subject]");
  const subject =
    subjectText === null
      ? ok(undefined)
      : parseSubjectReference(subjectText, { parameter: "filter[subject]" });
  if (!subject.isOk) return subject;
  const types =
    resourceType === null ? fragmentDefinitionsOf(state.manifest.schema, state.namespace) : [resourceType];
  const read: StoredRelationship[] = [];
  for (const type of types) {
    const found = await readRelationships(state, {
      filter: {
        resourceType: type,
        ...(resourceId === null ? {} : { resourceId }),
        ...(relation === null ? {} : { relation }),
        ...(subject.value === undefined ? {} : { subject: subject.value }),
      },
      consistency: input.consistency,
    });
    if (!found.isOk) return err(spiceDbFailure(found.error));
    read.push(...found.value);
  }
  const inTenant = await objectsInTenant({
    state,
    tenantId: input.tenantId,
    objects: read.map((relationship) => relationship.resource),
    consistency: input.consistency,
  });
  if (!inTenant.isOk) return inTenant;
  return ok(read.filter((_relationship, index) => inTenant.value[index] === true));
}
