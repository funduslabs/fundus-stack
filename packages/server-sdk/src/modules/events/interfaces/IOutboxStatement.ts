/**
 * One SQL statement of the outbox, with `$1`, `$2`, … placeholders, so any
 * PostgreSQL driver runs it (`pg`, `postgres` with `unsafe`, Drizzle).
 */
export interface IOutboxStatement {
  /** The SQL text. */
  readonly text: string;
  /** The values of the placeholders, in order: strings and numbers. */
  readonly values: readonly (string | number)[];
}
