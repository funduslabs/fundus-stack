import type { ILogger } from "@fundusstack/core";
import type { DatabaseContext } from "./DatabaseContext.ts";

/**
 * What signing and verifying platform JWTs need of the work they run for.
 */
export interface SigningContext extends DatabaseContext {
  /** Where a failure to load the keys is logged. */
  readonly logger: ILogger;
}
