import type { PlatformCredential } from "./PlatformCredential.ts";

/** A product credential as the token endpoint issued it. */
export interface IssuedCredential {
  /** The credential. */
  readonly credential: PlatformCredential;
  /** Its lifetime in milliseconds (`expires_in`). */
  readonly lifetime: number;
}
