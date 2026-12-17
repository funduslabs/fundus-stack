import type { ThrowingDataKeys } from "../services/secretsBridge.ts";
import type { PlatformConfig } from "./PlatformConfig.ts";
import type { DatabaseContext } from "./DatabaseContext.ts";
import type { SigningKeyCache } from "./SigningKeyCache.ts";

/**
 * What signing and verifying platform JWTs need from the application context.
 */
export interface SigningContext extends DatabaseContext {
  /** The data key of the installation, which encrypts the private signing keys. */
  readonly dataKeys: ThrowingDataKeys;
  /** The configuration: durations. */
  readonly config: PlatformConfig;
  /** This replica's copy of the keys. */
  readonly signingKeyCache: SigningKeyCache;
}
