import type { PlatformDatabase } from "./PlatformDatabase.ts";

/**
 * The part of the application context that database code needs.
 */
export interface DatabaseContext {
  /** The pool of the application role. */
  readonly database: PlatformDatabase;
  /**
   * Deletes what the gateway cached for revoked credentials
   * (`createExchangeRefusals`); absent where nothing is revoked.
   */
  readonly refuseExchanges?: (credentialHashes: readonly string[]) => Promise<void>;
}
