import type { EventConsumer } from "./EventConsumer.ts";

/**
 * What modules do with the outbox's events beyond SpiceDB writes, composed
 * in `src/plugins/application.ts`, so the shared outbox depends on no module.
 */
export interface OutboxConsumers {
  /** Run, in order, for every event. */
  readonly events: readonly EventConsumer[];
}
