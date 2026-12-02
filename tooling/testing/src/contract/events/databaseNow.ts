import type { Sql } from "postgres";

/**
 * The current time by the clock of a database, so rows it timestamps can
 * be compared with it.
 */
export async function databaseNow(sql: Sql): Promise<Date> {
  const [row] = await sql<{ now: Date }[]>`select clock_timestamp() as now`;
  if (row === undefined) throw new Error("The database did not tell its time.");
  return row.now;
}
