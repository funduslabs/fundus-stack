import type { IOutboxStatement } from "./IOutboxStatement.ts";

/**
 * Runs one statement of the outbox through the product's own data access
 * and returns its rows, `jsonb` columns parsed.
 */
export interface IOutboxExecute {
  <TRow>(statement: IOutboxStatement): Promise<readonly TRow[]>;
}
