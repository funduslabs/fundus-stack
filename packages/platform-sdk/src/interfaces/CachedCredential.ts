import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { PlatformCredential } from "./PlatformCredential.ts";

/** A JWT in the cache of `createServiceCredentials`, issued or still requested. */
export interface CachedCredential {
  /** Resolves to the credential, or rejects when the request failed. */
  readonly promise: Promise<IResult<PlatformCredential, ApiError>>;
  /** The credential once issued. */
  credential?: PlatformCredential;
  /** Epoch milliseconds after which the credential is renewed, once issued. */
  renewAt?: number;
  /** Epoch milliseconds at which the credential expires, once issued. */
  expiresAt?: number;
}
