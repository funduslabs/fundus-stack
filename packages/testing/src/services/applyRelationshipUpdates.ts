import {
  readRelationships,
  writeRelationships,
  type IRelationshipUpdate,
} from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import type { IWriteTenantRelationshipsArgs } from "../interfaces/IWriteTenantRelationshipsArgs.ts";
import { checkTenantLinksDroppedLast } from "./checkTenantLinksDroppedLast.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { relationshipNotHeld } from "../errors/relationshipNotHeld.ts";

/**
 * Checks that the resources and subjects of a batch belong to the tenant and writes it; the ZedToken.
 *
 * @param input - The request and the shared state with SpiceDB.
 * @param batch - The caller, the updates, and the resources the batch links to the tenant itself.
 * @returns The ZedToken of the write, or `permission_not_held`, `conflict` or a SpiceDB failure.
 */
export async function applyRelationshipUpdates(
  input: IFakeRequest,
  batch: {
    readonly caller: IWriteTenantRelationshipsArgs["caller"];
    readonly updates: readonly IRelationshipUpdate[];
    readonly joining: ReadonlySet<string>;
  },
): Promise<IResult<string, IFakeError>> {
  const { state } = input;
  const { caller, updates, joining } = batch;
  const linksLast = await checkTenantLinksDroppedLast(
    state,
    updates.filter((update) => update.operation === "delete").map((update) => update.relationship),
  );
  if (!linksLast.isOk) return linksLast;
  const joinable = await checkJoining(state, caller.tenantId, joining);
  if (!joinable.isOk) return joinable;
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

/** Checks that no other organisation owns a resource the batch links to the tenant itself. */
async function checkJoining(
  state: IFakeRequest["state"],
  tenantId: string,
  joining: ReadonlySet<string>,
): Promise<IResult<void, IFakeError>> {
  for (const key of joining) {
    const resource = parseObjectReference(key, { pointer: "/data/attributes/updates" });
    if (!resource.isOk) return resource;
    const owners = await readRelationships(state, {
      filter: { resourceType: resource.value.type, resourceId: resource.value.id, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!owners.isOk) return err(spiceDbFailure(owners.error));
    if (owners.value.some((owner) => owner.subject.id !== tenantId)) {
      return err(relationshipNotHeld(`${key} belongs to another organization.`));
    }
  }
  return ok(undefined);
}
