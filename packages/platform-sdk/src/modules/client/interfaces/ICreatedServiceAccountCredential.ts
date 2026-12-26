import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/** A credential just created. A client secret is shown this once. */
export interface ICreatedServiceAccountCredential {
  /** The credential. */
  readonly credential: IServiceAccountCredential;
  /** The client secret (`meta.credential`); it cannot be read again. Absent for a public key. */
  readonly secret?: string;
}
