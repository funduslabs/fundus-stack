/**
 * A client certificate that `createRenewingCertificate` holds, with the
 * private key that never left this process. The key is not reachable from
 * this object; `createClientAgent` hands it to TLS.
 */
export interface IClientCertificate {
  /** Grows by one with every renewal, so that connections of an older certificate can be told apart. */
  readonly version: number;
  /** The certificate as PEM. */
  readonly certificate: string;
  /** When the certificate stops being valid. */
  readonly expiresAt: Date;
}
