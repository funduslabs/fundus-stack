import type { SpiceDbConnection } from "@fundusstack/authz";
import type { HttpApplication, ServerApplication, Telemetry, TraceContext } from "@fundusstack/server";
import type { IMtlsFetch } from "@fundusstack/mtls";
import type { ThrowingDataKeys } from "../secrets/secretsBridge.ts";
import type { Valkey } from "iovalkey";
import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { MailTransport } from "../clients/mailer/interfaces/MailTransport.ts";
import type { ClientKeysCache } from "../clientKeys/interfaces/ClientKeysCache.ts";
import type { PlatformDatabase } from "../database/interfaces/PlatformDatabase.ts";
import type { OutboxConsumers } from "../outbox/interfaces/OutboxConsumers.ts";
import type { HttpOperations } from "../../interfaces/HttpOperations.ts";
import type { ProductRegistry } from "../products/interfaces/ProductRegistry.ts";
import type { SigningKeyCache } from "../signing/interfaces/SigningKeyCache.ts";
import type { RateLimitStore } from "../rateLimits/interfaces/RateLimitStore.ts";
import type { RealtimeHub } from "../realtime/interfaces/RealtimeHub.ts";
import type { StartState } from "../startup/interfaces/StartState.ts";

/**
 * Everything the service creates once at start and shares between requests:
 * what the HTTP layer of `@fundusstack/server` needs (logger, idempotency
 * store, server settings), what health and version report (readiness
 * checks, build) and the platform's own dependencies. Created by the Nitro
 * plugin.
 */
export interface ApplicationContext
  extends HttpApplication, Pick<ServerApplication, "build" | "readinessChecks"> {
  /** Request spans and metrics; flushed and stopped on shutdown. */
  readonly telemetry: Telemetry;
  /** The `platform` section of `fundus.config.yaml`. */
  readonly config: PlatformConfig;
  /** The connection pool of the application role; used through `withTenantTransaction`. */
  readonly database: PlatformDatabase;
  /** The data keys that encrypt stored secrets, one per tenant and one of the installation. */
  readonly dataKeys: ThrowingDataKeys;
  /** Deletes what the gateway cached for revoked sessions and tokens. */
  readonly refuseExchanges: (credentialHashes: readonly string[]) => Promise<void>;
  /** Where SpiceDB is; used through `@fundusstack/authz`. */
  readonly spiceDb: SpiceDbConnection;
  /** The SMTP transport for sign-in codes and invitations. */
  readonly mailer: MailTransport;
  /** The `fetch` of calls to the products of the installation: over mutual TLS with `platform.http.tls`. */
  readonly internalFetch: IMtlsFetch["fetch"];
  /** The Valkey connection for state every replica shares: rate limits and `Idempotency-Key` records. */
  readonly valkey: Valkey;
  /** Request counts for rate limits, in Valkey. */
  readonly rateLimitStore: RateLimitStore;
  /** Progress of the start steps readiness waits for. */
  readonly start: StartState;
  /** What the modules do with the events of the outbox. */
  readonly outboxConsumers: OutboxConsumers;
  /** What the HTTP layer runs of the modules: authentication, lookups, client certificates. */
  readonly httpOperations: HttpOperations;
  /** The products of the installation, kept current by the registry. */
  readonly registry: ProductRegistry;
  /** This replica's copy of the signing keys. */
  readonly signingKeyCache: SigningKeyCache;
  /** This replica's copy of fetched client keys. */
  readonly clientKeysCache: ClientKeysCache;
  /** Realtime fan-out between replicas (Valkey pub/sub). */
  readonly realtime: RealtimeHub;
  /**
   * The span the work runs in: the request's, or that of a background round,
   * the handling of an event or a delivery attempt (`tracedContextOf`);
   * absent at start.
   */
  readonly trace?: TraceContext;
}
