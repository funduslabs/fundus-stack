/** Changes of the certificate authority of an address; the origin never changes. */
export interface IUpdateAddressCertificateAuthorityArgs {
  /** The `etag` of the entry as last read; another change in between is a `412`. */
  readonly etag: string;
  /** PEM of the new certificate authority; the gateway takes it with the next call. */
  readonly certificateAuthority?: string;
}
