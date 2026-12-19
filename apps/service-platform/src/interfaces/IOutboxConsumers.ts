import type { IEventConsumer } from "./IEventConsumer.ts";

/**
 * What modules do with the outbox's events beyond SpiceDB writes, composed
 * in `src/plugins/application.ts`, so the shared outbox depends on no module.
 */
export interface IOutboxConsumers {
  /** Run, in order, for every event. */
  readonly events: readonly IEventConsumer[];
}
