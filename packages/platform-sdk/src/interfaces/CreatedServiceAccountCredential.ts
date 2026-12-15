import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/** A credential just created. A client secret is shown this once. */
export interface CreatedServiceAccountCredential {
  /** The credential. */
  readonly credential: ServiceAccountCredential;
  /** The client secret (`meta.secret`); it cannot be read again. Absent for a public key. */
  readonly secret?: string;
}
