import type { OutboxConsumers } from "../outbox/interfaces/OutboxConsumers.ts";

/**
 * What the composition root (`src/plugin.ts`) hands to `createApplicationContext`.
 */
export interface ApplicationContextInput {
  /** The modules' consumers of outbox events (`src/outboxConsumers.ts`). */
  readonly outboxConsumers: OutboxConsumers;
}
