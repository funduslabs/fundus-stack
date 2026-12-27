import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IDatabaseContext } from "./IDatabaseContext.ts";

/**
 * What signing and verifying platform JWTs need of the work they run for.
 */
export interface ISigningContext extends IDatabaseContext {
  /** Where a failure to load the keys is logged. */
  readonly logger: ILogger;
}
