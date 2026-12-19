/**
 * The service's outbox table (`outboxTableSql` of `@fundusstack/events-server`).
 */
export interface IContractOutbox {
  /** URL of a role that reads every row: the superuser of the test PostgreSQL. */
  readonly url: string;
  /** The table, schema-qualified, e.g. `platform.outbox_message`. */
  readonly table: string;
}
