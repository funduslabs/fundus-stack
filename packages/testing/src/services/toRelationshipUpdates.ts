import type { IRelationshipUpdate } from "@fundusstack/authz";
import { err, ok, type IResult } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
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
    const update = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const relationship = (
      typeof update["relationship"] === "object" && update["relationship"] !== null
        ? update["relationship"]
        : {}
    ) as Record<string, unknown>;
    const pointer = `/data/attributes/updates/${index}`;
    const operation = update["operation"];
    const relation = relationship["relation"];
    if (typeof operation !== "string" || !RELATIONSHIP_OPERATIONS.includes(operation)) {
      return err(
        invalidRelationshipUpdate(`${pointer}/operation`, "operation must be touch, create or delete."),
      );
    }
    if (typeof relation !== "string" || !RELATION_PATTERN.test(relation)) {
      return err(
        invalidRelationshipUpdate(`${pointer}/relationship/relation`, "relation must be a relation name."),
      );
    }
    const expiresAt = relationship["expiresAt"];
    if (
      expiresAt !== undefined &&
      (typeof expiresAt !== "string" ||
        !TIMESTAMP_PATTERN.test(expiresAt) ||
        Number.isNaN(Date.parse(expiresAt)))
    ) {
      // Like the platform, a valid expiry is accepted and not applied.
      return err(
        invalidRelationshipUpdate(
          `${pointer}/relationship/expiresAt`,
          "expiresAt must be a timestamp with an offset.",
        ),
      );
    }
    const resource = parseObjectReference(relationship["resource"], {
      pointer: `${pointer}/relationship/resource`,
    });
    if (!resource.isOk) return resource;
    const subject = parseSubjectReference(relationship["subject"], {
      pointer: `${pointer}/relationship/subject`,
    });
    if (!subject.isOk) return subject;
    updates.push({
      operation: operation as IRelationshipUpdate["operation"],
      relationship: { resource: resource.value, relation, subject: subject.value },
    });
  }
  return ok(updates);
}
