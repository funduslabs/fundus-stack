import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/**
 * A credential just created, with the client secret of a `secret`, which
 * is shown only this once.
 */
export interface ICreatedCredential {
  /** The credential as stored. */
  readonly credential: IServiceAccountCredential;
  /** The client secret; absent for a key. */
  readonly secret?: string;
}
