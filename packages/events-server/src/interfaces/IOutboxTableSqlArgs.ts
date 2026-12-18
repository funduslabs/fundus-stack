/**
 * Names the outbox table `outboxTableSql` creates.
 */
export interface IOutboxTableSqlArgs {
  /** `<schema>.<table>`, e.g. `mcp_gateway.outbox_message`. */
  readonly table: string;
}
