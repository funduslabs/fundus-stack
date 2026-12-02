import { useDatabase } from "../../postgres/useDatabase.ts";
import type { ContractOutbox } from "../interfaces/ContractOutbox.ts";

/**
 * The types of the events written to the outbox since a point in time, by
 * the clock of its database.
 */
export async function readOutboxEventTypes(outbox: ContractOutbox, since: Date): Promise<Set<string>> {
  const rows = await useDatabase(
    outbox.url,
    (sql) =>
      sql<{ type: string }[]>`
        select distinct payload->'event'->>'type' as type from ${sql(outbox.table)}
        where payload->>'kind' = 'event' and created_at >= ${since}`,
  );
  return new Set(rows.map((row) => row.type));
}
