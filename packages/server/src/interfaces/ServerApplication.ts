import type { Logger } from "@fundusstack/core";
import type { CompiledRoute } from "../dispatcher/interfaces/CompiledRoute.ts";
import type { BuildInfo } from "./BuildInfo.ts";
import type { IdempotencyStore } from "./IdempotencyStore.ts";
import type { ReadinessCheck } from "./ReadinessCheck.ts";
import type { ServerSettings } from "./ServerSettings.ts";

/**
 * What the HTTP layer needs from the application context a service creates
 * once at start. A service's own context extends it.
 */
export interface ServerApplication {
  /** The service logger; requests use a child with their ids. */
  readonly logger: Logger;
  /** Name and version reported by `/version`. */
  readonly build: BuildInfo;
  /** The route table compiled for matching, most specific first (`compileRoutes`). */
  readonly routes: readonly CompiledRoute[];
  /** Checks that `/health/ready` runs; all must pass. */
  readonly readinessChecks: readonly ReadinessCheck[];
  /** Stored responses of requests with an `Idempotency-Key`. */
  readonly idempotencyStore: IdempotencyStore;
  /** Settings of the HTTP layer. */
  readonly server: ServerSettings;
}
