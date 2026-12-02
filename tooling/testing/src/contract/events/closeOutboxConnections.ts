import { outboxConnections } from "./outboxConnections.ts";

/**
 * Closes the shared outbox connections at the end of the run.
 */
export async function closeOutboxConnections(): Promise<void> {
  const connections = [...outboxConnections.values()];
  outboxConnections.clear();
  await Promise.allSettled(connections.map((sql) => sql.end()));
}
