import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * A credential just created, with the client secret of a `secret`, which
 * is shown only this once.
 */
export interface CreatedCredential {
  /** The credential as stored. */
  readonly credential: ServiceAccountCredential;
  /** The client secret; absent for a key. */
  readonly secret?: string;
}
