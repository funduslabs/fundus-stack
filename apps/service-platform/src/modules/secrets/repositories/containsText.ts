import { ilike, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

/**
 * The condition that a column contains a text, whatever the case.
 *
 * @param column - The column.
 * @param text - The text; `%`, `_` and `\` have no special meaning.
 * @returns The condition.
 */
export function containsText(column: PgColumn, text: string): SQL {
  return ilike(column, `%${text.replace(/[\\%_]/gu, "\\$&")}%`);
}
