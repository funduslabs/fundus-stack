import type { EventAudience, FundusEvent } from "@funduslabs/core";

/**
 * What `defineOutbox` needs: where the product's outbox table is and how
 * its events are made.
 */
export interface OutboxInput {
  /** The product's outbox table, `<schema>.<table>` (e.g. `mcp_gateway.outbox_message`), shaped as `outboxTableSql` shows. */
  readonly table: string;
  /** `source` of the events this service emits, `fundus-<slug>`. */
  readonly source: string;
  /** Names of the event targets; every event is queued once per target and delivered to each on its own. */
  readonly eventTargets: readonly string[];
  /** The realtime audience of an event (ADR G-0011 §8.7); without it events have none. */
  readonly audienceOf?: (event: FundusEvent) => readonly EventAudience[] | undefined;
}
