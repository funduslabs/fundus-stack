import { readRelationships, writeRelationships, type IRelationshipUpdate } from "@fundusstack/authz";
import { err, type IResult } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import type { RelationshipsWriteInput } from "../interfaces/RelationshipsWriteInput.ts";
import { checkTenantLinksDroppedLast } from "./checkTenantLinksDroppedLast.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { relationshipNotHeld } from "../errors/relationshipNotHeld.ts";

/** Checks that the resources and subjects of a batch belong to the tenant and writes it; the ZedToken. */
export async function applyRelationshipUpdates(
  input: FakeRequest,
  batch: {
    readonly caller: RelationshipsWriteInput["caller"];
    readonly updates: readonly IRelationshipUpdate[];
    readonly joining: ReadonlySet<string>;
  },
): Promise<IResult<string, FakeError>> {
  const { state } = input;
  const { caller, updates, joining } = batch;
  const linksLast = await checkTenantLinksDroppedLast(
    state,
    updates.filter((update) => update.operation === "delete").map((update) => update.relationship),
  );
  if (!linksLast.isOk) return linksLast;
  for (const key of joining) {
    const resource = parseObjectReference(key, { pointer: "/data/attributes/updates" });
    if (!resource.isOk) return resource;
    const owners = await readRelationships(state, {
      filter: { resourceType: resource.value.type, resourceId: resource.value.id, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!owners.isOk) return err(spiceDbFailure(owners.error));
    if (owners.value.some((owner) => owner.subject.id !== caller.tenantId)) {
      return err(relationshipNotHeld(`${key} belongs to another organization.`));
    }
  }
  const others = updates
    .flatMap((update) => [update.relationship.resource, update.relationship.subject])
    .filter((object) => !joining.has(formatSubjectReference({ type: object.type, id: object.id })));
  const inTenant = await objectsInTenant({
    state,
    tenantId: caller.tenantId,
    objects: others,
    consistency: { kind: "full" },
  });
  if (!inTenant.isOk) return inTenant;
  const outside = others.find((_object, index) => inTenant.value[index] !== true);
  if (outside !== undefined)
    return err(relationshipNotHeld(`${outside.type}:${outside.id} does not belong to the organization.`));
  const written = await writeRelationships(state, { updates });
  if (written.isOk) return written;
  if (written.error.spiceDbStatus === 409) {
    return err({ code: "conflict", detail: "A relationship to create exists already." });
  }
  return err(spiceDbFailure(written.error));
}
