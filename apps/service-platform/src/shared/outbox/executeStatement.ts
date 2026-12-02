import type { OutboxStatement } from "@funduslabs/events-server";
import { type SQL, sql } from "drizzle-orm";
import type { PlatformTransaction } from "../database/interfaces/PlatformTransaction.ts";

/**
 * Runs a statement of the outbox (`$1`, `$2`, … placeholders) in an open
 * Drizzle transaction and returns its rows.
 */
export async function executeStatement<TRow>(
  database: PlatformTransaction,
  statement: OutboxStatement,
): Promise<readonly TRow[]> {
  const chunks: SQL[] = statement.text
    .split(/\$(\d+)/u)
    .map((chunk, index) => (index % 2 === 0 ? sql.raw(chunk) : sql`${statement.values[Number(chunk) - 1]}`));
  return [...(await database.execute<Record<string, unknown>>(sql.join(chunks)))] as unknown as TRow[];
}
