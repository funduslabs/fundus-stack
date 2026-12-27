import type { ISqlParameter } from "./ISqlParameter.ts";

/**
 * Runs one SQL statement with `$1`-style parameters and returns its rows.
 * The product adapts its client, e.g. for postgres.js
 * `{ query: (text, parameters) => transaction.unsafe(text, [...parameters]) }`.
 * Inside a `Pseudonymizer` call it must be the product's tenant
 * transaction (READ COMMITTED, `app.tenant_id` set to the call's tenant).
 */
export interface IPseudonymSql {
  /** Runs the statement `text` with its `$n` parameters and returns the rows, one record per row. */
  query(text: string, parameters: readonly ISqlParameter[]): Promise<readonly Record<string, unknown>[]>;
}
