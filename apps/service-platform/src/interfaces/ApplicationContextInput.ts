import type { Telemetry } from "@fundusstack/server";
import type { OutboxConsumers } from "./OutboxConsumers.ts";
import type { HttpOperations } from "./HttpOperations.ts";

/**
 * What the composition root (`src/plugins/application.ts`) hands to `createApplicationContext`.
 */
export interface ApplicationContextInput {
  /** The modules' consumers of outbox events (`src/plugins/application.ts`). */
  readonly outboxConsumers: OutboxConsumers;
  /** What the HTTP layer runs of the modules (`src/plugins/application.ts`). */
  readonly httpOperations: HttpOperations;
  /** The telemetry: `useTelemetry` in the service, one without export in a server command. */
  readonly telemetry: Telemetry;
}
