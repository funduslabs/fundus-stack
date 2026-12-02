import { useDatabase } from "../../postgres/useDatabase.ts";

/**
 * The current time by the clock of a database, so rows it timestamps can
 * be compared with it.
 */
export async function databaseNow(url: string): Promise<Date> {
  const [row] = await useDatabase(url, (sql) => sql<{ now: Date }[]>`select clock_timestamp() as now`);
  if (row === undefined) throw new Error("The database did not tell its time.");
  return row.now;
}
