import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";
import type { DatabaseContext } from "../../database/interfaces/DatabaseContext.ts";
import type { SigningKeyCache } from "./SigningKeyCache.ts";

/**
 * What signing and verifying platform JWTs need from the application context.
 */
export interface SigningContext extends DatabaseContext {
  /** The configuration: encryption key and durations. */
  readonly config: PlatformConfig;
  /** This replica's copy of the keys. */
  readonly signingKeyCache: SigningKeyCache;
}
