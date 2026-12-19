import type { IOutboxStatement } from "@fundusstack/events-server";
import { type SQL, sql } from "drizzle-orm";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";

/**
 * Runs a statement of the outbox (`$1`, `$2`, … placeholders) in an open
 * Drizzle transaction and returns its rows. The outbox names the type of the
 * rows of its own statements (`IOutboxExecute`); the database does not check it.
 *
 * @param database - The open transaction the statement runs in.
 * @param statement - The SQL text with numbered placeholders and the values that fill them.
 * @returns The rows the statement returns, typed as the outbox names them.
 */
export function executeStatement<TRow>(
  database: IPlatformTransaction,
  statement: IOutboxStatement,
): Promise<readonly TRow[]>;
/**
 * The implementation of the overload above, which binds each placeholder to its value.
 *
 * @param database - The open transaction the statement runs in.
 * @param statement - The SQL text with numbered placeholders and the values that fill them.
 * @returns The rows the statement returns.
 */
export async function executeStatement(
  database: IPlatformTransaction,
  statement: IOutboxStatement,
): Promise<readonly unknown[]> {
  const chunks: SQL[] = statement.text
    .split(/\$(\d+)/u)
    .map((chunk, index) => (index % 2 === 0 ? sql.raw(chunk) : sql`${statement.values[Number(chunk) - 1]}`));
  return [...(await database.execute(sql.join(chunks)))];
}
