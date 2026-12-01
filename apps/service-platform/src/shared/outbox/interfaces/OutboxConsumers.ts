import type { EventConsumer } from "./EventConsumer.ts";
import type { TaskConsumer } from "./TaskConsumer.ts";

/**
 * What modules do with outbox messages beyond SpiceDB writes, composed in
 * `src/outboxConsumers.ts`, so the shared outbox depends on no module.
 */
export interface OutboxConsumers {
  /** Run, in order, for every event. */
  readonly events: readonly EventConsumer[];
  /** Run for task messages, by task name. */
  readonly tasks: Readonly<Record<string, TaskConsumer>>;
}
