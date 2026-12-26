import type { IPlatformCredential } from "./IPlatformCredential.ts";

/** A JWT as the token endpoint issued it. */
export interface IIssuedCredential {
  /** The credential. */
  readonly credential: IPlatformCredential;
  /** Its lifetime in milliseconds (`expires_in`). */
  readonly lifetime: number;
}
