/**
 * Columns of the certificate authority of an address to set; absent ones stay.
 */
export interface IAddressCertificateAuthorityChanges {
  /** PEM of the certificate authority; `null` for the public ones. */
  readonly certificateAuthority?: string | null;
  /** Whether the proxy refuses every call to the origin. */
  readonly isBlocked?: boolean;
}
