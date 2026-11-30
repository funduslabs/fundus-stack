import type { Logger } from "@fundusstack/core";
import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { CompiledRoute } from "../../http/dispatcher/interfaces/CompiledRoute.ts";
import type { MailTransport } from "../clients/mailer/index.ts";
import type { SpiceDbConnection } from "../clients/spicedb/interfaces/SpiceDbConnection.ts";
import type { PlatformDatabase } from "../database/interfaces/PlatformDatabase.ts";
import type { OutboxConsumers } from "../outbox/interfaces/OutboxConsumers.ts";
import type { ProductRegistry } from "../products/index.ts";
import type { SigningKeyCache } from "../signing/index.ts";
import type { RateLimitStore } from "../rateLimits/index.ts";
import type { RealtimeHub } from "../realtime/index.ts";
import type { StartState } from "../startup/interfaces/StartState.ts";
import type { BuildInfo } from "./BuildInfo.ts";
import type { IdempotencyStore } from "./IdempotencyStore.ts";
import type { ReadinessCheck } from "./ReadinessCheck.ts";

/**
 * Everything the service creates once at start and shares between requests.
 * Created by the Nitro plugin.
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
  /** The connection pool of the application role; used through `withTenantTransaction`. */
  readonly database: PlatformDatabase;
  /** Where SpiceDB is; used through `shared/clients/spicedb/`. */
  readonly spiceDb: SpiceDbConnection;
  /** The SMTP transport for sign-in codes and invitations. */
  readonly mailer: MailTransport;
  /** Request counts for rate limits. */
  readonly rateLimitStore: RateLimitStore;
  /** Progress of the start steps readiness waits for. */
  readonly start: StartState;
  /** What the modules do with events and tasks of the outbox. */
  readonly outboxConsumers: OutboxConsumers;
  /** The products of the installation, kept current by the registry. */
  readonly registry: ProductRegistry;
  /** This replica's copy of the signing keys. */
  readonly signingKeyCache: SigningKeyCache;
  /** Realtime fan-out between replicas (Valkey pub/sub). */
  readonly realtime: RealtimeHub;
}
