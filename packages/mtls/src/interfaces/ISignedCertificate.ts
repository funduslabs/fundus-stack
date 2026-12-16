/** A certificate that an authority signed for a public key it did not make. */
export interface ISignedCertificate {
  /** The certificate as PEM. */
  readonly certificate: string;
  /** When the certificate stops being valid. */
  readonly expiresAt: Date;
}
