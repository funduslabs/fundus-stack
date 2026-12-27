import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { err, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";
import { MAX_UPDATES } from "../constants/MAX_UPDATES.ts";
import { RELATIONSHIP_OPERATIONS } from "../constants/RELATIONSHIP_OPERATIONS.ts";
import { RELATION_PATTERN } from "../constants/RELATION_PATTERN.ts";
import { TIMESTAMP_PATTERN } from "../constants/TIMESTAMP_PATTERN.ts";
import { invalidRelationshipUpdate } from "../errors/invalidRelationshipUpdate.ts";

/**
 * The updates of the body; `400` when they are not 1 to 1000 valid updates.
 *
 * @param value - The `updates` attribute of the request body, not yet checked.
 * @returns The parsed updates, or an `invalid_request` error that points to the first invalid one.
 */
export function toRelationshipUpdates(value: unknown): IResult<IRelationshipUpdate[], IFakeError> {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_UPDATES) {
    return err(
      invalidRelationshipUpdate("/data/attributes/updates", `updates must hold 1 to ${MAX_UPDATES} updates.`),
    );
  }
  const updates: IRelationshipUpdate[] = [];
  for (const [index, item] of value.entries()) {
    const update = toRelationshipUpdate(item, `/data/attributes/updates/${index}`);
    if (!update.isOk) return update;
    updates.push(update.value);
  }
  return ok(updates);
}

/** One update of the body at `pointer`; `400` when it is no valid update. */
function toRelationshipUpdate(item: unknown, pointer: string): IResult<IRelationshipUpdate, IFakeError> {
  const update = isJsonObject(item) ? item : {};
  const relationship = isJsonObject(update["relationship"]) ? update["relationship"] : {};
  const operation = update["operation"];
  const relation = relationship["relation"];
  if (!isRelationshipOperation(operation)) {
    return err(
      invalidRelationshipUpdate(`${pointer}/operation`, "operation must be touch, create or delete."),
    );
  }
  if (typeof relation !== "string" || !RELATION_PATTERN.test(relation)) {
    return err(
      invalidRelationshipUpdate(`${pointer}/relationship/relation`, "relation must be a relation name."),
    );
  }
  const expiry = checkExpiry(relationship["expiresAt"], `${pointer}/relationship/expiresAt`);
  if (!expiry.isOk) return expiry;
  const resource = parseObjectReference(relationship["resource"], {
    pointer: `${pointer}/relationship/resource`,
  });
  if (!resource.isOk) return resource;
  const subject = parseSubjectReference(relationship["subject"], {
    pointer: `${pointer}/relationship/subject`,
  });
  if (!subject.isOk) return subject;
  return ok({ operation, relationship: { resource: resource.value, relation, subject: subject.value } });
}

/** Whether a value is the operation of an update: `touch`, `create` or `delete`. */
function isRelationshipOperation(value: unknown): value is IRelationshipUpdate["operation"] {
  return typeof value === "string" && RELATIONSHIP_OPERATIONS.includes(value);
}

/** Checks an `expiresAt`: absent, or a timestamp with an offset; `400` at `pointer` otherwise. */
function checkExpiry(expiresAt: unknown, pointer: string): IResult<void, IFakeError> {
  if (
    expiresAt !== undefined &&
    (typeof expiresAt !== "string" ||
      !TIMESTAMP_PATTERN.test(expiresAt) ||
      Number.isNaN(Date.parse(expiresAt)))
  ) {
    // Like the platform, a valid expiry is accepted and not applied.
    return err(invalidRelationshipUpdate(pointer, "expiresAt must be a timestamp with an offset."));
  }
  return ok(undefined);
}
