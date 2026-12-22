/** The certificate authority of an address to register, for the calling service. */
export interface ICreateAddressCertificateAuthorityArgs {
  /** The `https` origin it is trusted for: scheme, host and port, without a path; never changes. */
  readonly origin: string;
  /** PEM of the certificate authority that issued the server certificate of the address. */
  readonly certificateAuthority: string;
}
