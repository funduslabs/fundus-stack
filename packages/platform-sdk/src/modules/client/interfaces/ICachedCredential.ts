import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IPlatformCredential } from "./IPlatformCredential.ts";

/** A JWT in the cache of `createServiceCredentials`, issued or still requested. */
export interface ICachedCredential {
  /** Resolves to the credential, or rejects when the request failed. */
  readonly promise: Promise<IResult<IPlatformCredential, IApiError>>;
  /** The credential once issued. */
  readonly credential?: IPlatformCredential;
  /** Epoch milliseconds after which the credential is renewed, once issued. */
  readonly renewAt?: number;
  /** Epoch milliseconds at which the credential expires, once issued. */
  readonly expiresAt?: number;
}
