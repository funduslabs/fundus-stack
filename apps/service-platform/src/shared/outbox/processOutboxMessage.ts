import { deleteRelationships } from "../clients/spicedb/deleteRelationships.ts";
import { writeRelationships } from "../clients/spicedb/writeRelationships.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ClaimedOutboxMessage } from "./interfaces/ClaimedOutboxMessage.ts";

/**
 * Works off one claimed message by its kind. Relationship changes go to
 * SpiceDB. Events have no consumer yet: webhook delivery to the subscribers
 * of `fundus.config.yaml` is added here (FUN-21).
 */
export async function processOutboxMessage(
  context: ApplicationContext,
  message: ClaimedOutboxMessage,
): Promise<void> {
  const { payload } = message;
  if (payload.kind === "relationshipWrite") {
    await writeRelationships(context, { updates: payload.updates });
  } else if (payload.kind === "relationshipDelete") {
    await deleteRelationships(context, { filter: payload.filter });
  }
}
