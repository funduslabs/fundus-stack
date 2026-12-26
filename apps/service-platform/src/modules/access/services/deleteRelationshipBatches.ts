import { writeRelationships, type IRelationship } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * Deletes the relationships in writes SpiceDB accepts.
 *
 * @param relationships - The relationships to delete.
 * @returns Nothing, or `500` `internal` when a write fails (`spiceDbFailure`); the writes before it stay.
 */
export async function deleteRelationshipBatches(
  relationships: readonly IRelationship[],
): Promise<IResult<void, IRequestError>> {
  for (let start = 0; start < relationships.length; start += BATCH_SIZE) {
    const written = await writeRelationships(useSpiceDb(), {
      updates: relationships
        .slice(start, start + BATCH_SIZE)
        .map((relationship) => ({ operation: "delete" as const, relationship })),
    });
    if (!written.isOk) return err(spiceDbFailure(written.error));
  }
  return ok(undefined);
}
