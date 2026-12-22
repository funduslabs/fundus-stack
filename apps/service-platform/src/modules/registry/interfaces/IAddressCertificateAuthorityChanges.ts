/**
 * Columns of the certificate authority of an address to set; absent ones stay.
 */
export interface IAddressCertificateAuthorityChanges {
  /** PEM of the certificate authority. */
  readonly certificateAuthority?: string;
}
