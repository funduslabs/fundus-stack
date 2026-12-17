import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { OutboxConsumers } from "../outbox/interfaces/OutboxConsumers.ts";
import type { HttpOperations } from "../../interfaces/HttpOperations.ts";

/**
 * What the composition root (`src/plugins/application.ts`) hands to `createApplicationContext`.
 */
export interface ApplicationContextInput {
  /** The modules' consumers of outbox events (`src/outboxConsumers.ts`). */
  readonly outboxConsumers: OutboxConsumers;
  /** What the HTTP layer runs of the modules (`src/httpOperations.ts`). */
  readonly httpOperations: HttpOperations;
  /** The `platform` section to use; read from `fundus.config.yaml` when absent. */
  readonly config?: PlatformConfig;
}
