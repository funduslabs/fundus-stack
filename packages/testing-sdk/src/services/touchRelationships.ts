import {
  writeRelationships,
  type IRelationship,
  type ISpiceDbContext,
  type ISpiceDbError,
} from "@fundusstack/server-sdk/spicedb";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { WRITE_BATCH_SIZE } from "../constants/WRITE_BATCH_SIZE.ts";

/**
 * Writes relationships with `touch`, in batches of SpiceDB's 1000.
 *
 * @param context - The connection to SpiceDB.
 * @param relationships - The relationships to write.
 * @returns The first failure of a batch, if any.
 */
export async function touchRelationships(
  context: ISpiceDbContext,
  relationships: readonly IRelationship[],
): Promise<IResult<void, ISpiceDbError>> {
  for (let start = 0; start < relationships.length; start += WRITE_BATCH_SIZE) {
    const written = await writeRelationships(context, {
      updates: relationships
        .slice(start, start + WRITE_BATCH_SIZE)
        .map((relationship) => ({ operation: "touch" as const, relationship })),
    });
    if (!written.isOk) return written;
  }
  return ok(undefined);
}
