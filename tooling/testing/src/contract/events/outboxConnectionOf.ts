import postgres, { type Sql } from "postgres";
import { outboxConnections } from "./outboxConnections.ts";

/**
 * The shared connection to an outbox's database, opened on first use, so
 * the hooks around every step do not connect each time.
 */
export function outboxConnectionOf(url: string): Sql {
  let sql = outboxConnections.get(url);
  if (sql === undefined) {
    sql = postgres(url, { max: 1, onnotice: () => {} });
    outboxConnections.set(url, sql);
  }
  return sql;
}
