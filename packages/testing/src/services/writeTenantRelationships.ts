import { err, type IResult } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import type { RelationshipsWriteInput } from "../interfaces/RelationshipsWriteInput.ts";
import { checkOwnNamespace } from "./checkOwnNamespace.ts";
import { serializeWrite } from "./serializeWrite.ts";
import { applyRelationshipUpdates } from "./applyRelationshipUpdates.ts";
import { toRelationshipUpdates } from "./toRelationshipUpdates.ts";
import { relationshipNotHeld } from "../errors/relationshipNotHeld.ts";

/** Checks and applies the batch of a request body; returns the ZedToken. */
export async function writeTenantRelationships(
  input: FakeRequest,
  request: RelationshipsWriteInput,
): Promise<IResult<string, FakeError>> {
  const { state } = input;
  const { caller } = request;
  const read = toRelationshipUpdates(request.attributes["updates"]);
  if (!read.isOk) return read;
  const updates = read.value;
  const own = checkOwnNamespace({
    namespace: state.namespace,
    types: updates.map((update) => update.relationship.resource.type),
  });
  if (!own.isOk) return own;
  const tenantLinks = updates.filter((update) => update.relationship.relation === "tenant");
  if (
    tenantLinks.some(
      ({ relationship }) =>
        relationship.subject.type !== "tenant" || relationship.subject.id !== caller.tenantId,
    )
  ) {
    return err(relationshipNotHeld("A tenant relation must name the organization of the token."));
  }
  const joining = new Set(
    tenantLinks
      .filter((update) => update.operation !== "delete")
      .map(({ relationship }) => formatSubjectReference(relationship.resource)),
  );
  return serializeWrite(state, () => applyRelationshipUpdates(input, { caller, updates, joining }));
}
