import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";
import type { IWriteTenantRelationshipsArgs } from "../interfaces/IWriteTenantRelationshipsArgs.ts";
import { checkOwnNamespace } from "./checkOwnNamespace.ts";
import { serializeWrite } from "./serializeWrite.ts";
import { applyRelationshipUpdates } from "./applyRelationshipUpdates.ts";
import { toRelationshipUpdates } from "./toRelationshipUpdates.ts";
import { relationshipNotHeld } from "../errors/relationshipNotHeld.ts";

/**
 * Checks and applies the batch of a request body; returns the ZedToken.
 *
 * @param input - The request with the fake platform's state.
 * @param request - The authenticated caller and the attributes of the request body.
 * @returns The ZedToken of the write, or the error the fake platform answers with.
 */
export async function writeTenantRelationships(
  input: IFakeRequest,
  request: IWriteTenantRelationshipsArgs,
): Promise<IResult<string, IFakeError>> {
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
