/**
 * Runs one SQL statement with `$1`-style parameters and returns its rows.
 * The product adapts its client, e.g. for postgres.js
 * `{ query: (text, parameters) => transaction.unsafe(text, [...parameters]) }`.
 * Inside a `Pseudonymizer` call it must be the product's tenant
 * transaction (READ COMMITTED, `app.tenant_id` set to the call's tenant).
 */
export interface PseudonymSql {
  query(text: string, parameters: readonly SqlParameter[]): Promise<readonly Record<string, unknown>[]>;
}

/** A value bound to a `$n` placeholder. */
export type SqlParameter = string | number | null;
