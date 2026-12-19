import type { IOutboxStatement } from "@fundusstack/events-server";
import { type SQL, sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";

/**
 * Runs a statement of the outbox (`$1`, `$2`, … placeholders) in an open
 * Drizzle transaction and returns its rows.
 */
export async function executeStatement<TRow>(
  database: IPlatformTransaction,
  statement: IOutboxStatement,
): Promise<readonly TRow[]> {
  const chunks: SQL[] = statement.text
    .split(/\$(\d+)/u)
    .map((chunk, index) => (index % 2 === 0 ? sql.raw(chunk) : sql`${statement.values[Number(chunk) - 1]}`));
  return [...(await database.execute(sql.join(chunks)))] as unknown as TRow[];
}
