import { writeRelationships, type StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/**
 * Deletes the relationships in writes SpiceDB accepts.
 *
 * @param context - The application.
 * @param relationships - The relationships to delete.
 * @returns Nothing, or `500` `internal` when a write fails (`spiceDbFailure`); the writes before it stay.
 */
export async function deleteRelationshipBatches(
  context: ApplicationContext,
  relationships: readonly StoredRelationship[],
): Promise<IResult<void, RequestError>> {
  for (let start = 0; start < relationships.length; start += BATCH_SIZE) {
    const written = await writeRelationships(context, {
      updates: relationships
        .slice(start, start + BATCH_SIZE)
        .map((relationship) => ({ operation: "delete" as const, relationship })),
    });
    if (!written.isOk) return err(spiceDbFailure(written.error));
  }
  return ok(undefined);
}
