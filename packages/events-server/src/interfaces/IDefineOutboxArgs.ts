import type { IEventAudience, IEventEnvelope } from "@fundusstack/core";

/**
 * What `defineOutbox` needs: where the product's outbox table is and how
 * its events are made.
 */
export interface IDefineOutboxArgs {
  /** The product's outbox table, `<schema>.<table>` (e.g. `mcp_gateway.outbox_message`), shaped as `outboxTableSql` shows. */
  readonly table: string;
  /** Names of the event targets; every event is queued once per target and delivered to each on its own. */
  readonly eventTargets: readonly string[];
  /**
   * How long `reserveQueuedRelationships` keeps relationship changes from
   * the dispatcher's batches, in milliseconds; default one minute. It is a
   * lease: when the reserving request dies before it applies them, they are
   * due again once it ends.
   */
  readonly reservationMs?: number;
  /** The realtime audience of an event (ADR G-0011 §8.7); without it events have none. */
  readonly audienceOf?: (event: IEventEnvelope) => readonly IEventAudience[] | undefined;
}
