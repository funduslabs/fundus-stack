import type { Logger } from "@fundusstack/core";
import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { CompiledRoute } from "../../http/dispatcher/interfaces/CompiledRoute.ts";
import type { BuildInfo } from "./BuildInfo.ts";
import type { IdempotencyStore } from "./IdempotencyStore.ts";
import type { ReadinessCheck } from "./ReadinessCheck.ts";

/**
 * Everything the service creates once at start and shares between requests.
 * Created by the Nitro plugin; later sub-systems (database pool, clients) are
 * added here.
 */
export interface ApplicationContext {
  /** The `platform` section of `fundus.config.yaml`. */
  readonly config: PlatformConfig;
  /** The service logger; requests use a child with their ids. */
  readonly logger: Logger;
  /** Name and version reported by `/version`. */
  readonly build: BuildInfo;
  /** The route table compiled for matching, most specific first. */
  readonly routes: readonly CompiledRoute[];
  /** Checks that `/health/ready` runs; all must pass. */
  readonly readinessChecks: readonly ReadinessCheck[];
  /** Stored responses of requests with an `Idempotency-Key`. */
  readonly idempotencyStore: IdempotencyStore;
}
