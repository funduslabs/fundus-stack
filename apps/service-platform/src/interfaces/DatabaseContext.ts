import type { TraceContext } from "@fundusstack/server";
import type { PlatformDatabase } from "./PlatformDatabase.ts";
import type { PlatformOutbox } from "./PlatformOutbox.ts";

/**
 * The part of the application context that database code needs.
 */
export interface DatabaseContext {
  /** The pool of the application role. */
  readonly database: PlatformDatabase;
  /** The outbox the transactions write their events and relationship changes to. */
  readonly outbox: PlatformOutbox;
  /**
   * Deletes what the gateway cached for revoked credentials
   * (`createExchangeRefusals`); absent where nothing is revoked.
   */
  readonly refuseExchanges?: (credentialHashes: readonly string[]) => Promise<void>;
  /**
   * The span the work runs in: the request's, or that of a background
   * round or the handling of an event (`tracedContextOf`). The events of
   * its transactions carry its `traceparent`.
   */
  readonly trace?: TraceContext;
}
