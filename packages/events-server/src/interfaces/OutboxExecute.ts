import type { OutboxStatement } from "./OutboxStatement.ts";

/**
 * Runs one statement of the outbox through the product's own data access
 * and returns its rows, `jsonb` columns parsed.
 */
export type OutboxExecute = <TRow>(statement: OutboxStatement) => Promise<readonly TRow[]>;
