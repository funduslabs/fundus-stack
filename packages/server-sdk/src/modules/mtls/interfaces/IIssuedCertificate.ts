import type { IPrivateKey } from "./IPrivateKey.ts";

/** A certificate that an authority issued, with the key of its owner. */
export interface IIssuedCertificate {
  /** The certificate as PEM. */
  readonly certificate: string;
  /** The private key that belongs to the certificate. */
  readonly privateKey: IPrivateKey;
  /** When the certificate stops being valid. */
  readonly expiresAt: Date;
}
