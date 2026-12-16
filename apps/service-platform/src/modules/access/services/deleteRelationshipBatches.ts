import { writeRelationships, type StoredRelationship } from "@fundusstack/authz";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";

/** Most updates of one SpiceDB write. */
const BATCH_SIZE = 1000;

/** Deletes the relationships in writes SpiceDB accepts; throws when one fails. */
export async function deleteRelationshipBatches(
  context: ApplicationContext,
  relationships: readonly StoredRelationship[],
): Promise<void> {
  for (let start = 0; start < relationships.length; start += BATCH_SIZE) {
    unwrapSpiceDb(
      await writeRelationships(context, {
        updates: relationships
          .slice(start, start + BATCH_SIZE)
          .map((relationship) => ({ operation: "delete" as const, relationship })),
      }),
    );
  }
}
