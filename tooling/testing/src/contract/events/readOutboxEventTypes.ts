import type { Sql } from "postgres";

/**
 * The types of the events written to an outbox table since a point in
 * time, by the clock of its database.
 */
export async function readOutboxEventTypes(sql: Sql, table: string, since: Date): Promise<Set<string>> {
  const rows = await sql<{ type: string }[]>`
    select distinct payload->'event'->>'type' as type from ${sql(table)}
    where payload->>'kind' = 'event' and created_at >= ${since}`;
  return new Set(rows.map((row) => row.type));
}
