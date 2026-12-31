/** The certificate authority of an address to register, for the calling service. */
export interface ICreateAddressCertificateAuthorityArgs {
  /** The `https` origin it is trusted for: scheme, host and port, without a path; never changes. */
  readonly origin: string;
  /** PEM of the certificate authority that issued the server certificate of the address; `null` for a public one. */
  readonly certificateAuthority: string | null;
  /** Whether the proxy refuses every call of the organisation to the origin; `false` unless given. */
  readonly isBlocked?: boolean;
}
