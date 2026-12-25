/**
 * A connection that was asked for inside an open transaction.
 */
export interface INestedConnection {
  /** The SQL text with placeholders, without its values; `begin` for a transaction. */
  readonly statement: string;
  /** Where it happened; its stack leads to the caller of a transaction, of a query only as far as Drizzle. */
  readonly error: Error;
}
