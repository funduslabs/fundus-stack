import { type SQL, sql } from "drizzle-orm";

/**
 * The current time on the database's clock, also within a transaction that
 * started earlier (`now()` is the start of the transaction). Compared with
 * other times of the database, it does not depend on the clock of a replica.
 *
 * @returns An SQL expression of the moment.
 */
export function databaseClock(): SQL<Date> {
  return sql<Date>`clock_timestamp()`;
}
