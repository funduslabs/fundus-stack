import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { Valkey } from "iovalkey";

/** What the functions of the exchange cache share. */
export interface IExchangeCacheContext {
  /** The connection to Valkey. */
  readonly valkey: Valkey;
  /** Where a Valkey that does not answer is logged. */
  readonly logger: ILogger;
}
