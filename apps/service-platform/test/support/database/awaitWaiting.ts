import { waitUntil } from "@fundusstack/testing-sdk/steps";
import type { Sql } from "postgres";

/** Waits until this many connections to the database wait for a lock. */
export async function awaitWaiting(sql: Sql, count: number): Promise<void> {
  await waitUntil(
    async () => {
      const rows = await sql`select 1 from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock'`;
      return rows.length >= count ? true : undefined;
    },
    { timeoutMs: 10_000, intervalMs: 50, description: `${count} changes to wait for a lock` },
  );
}
