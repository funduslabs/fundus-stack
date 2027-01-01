/**
 * A certificate authority of an address to register.
 */
export interface INewAddressCertificateAuthority {
  /** Id. */
  readonly id: string;
  /** Slug of the service that registers it. */
  readonly service: string;
  /** The `https` origin it is trusted for, as the URL standard serializes it. */
  readonly origin: string;
  /** PEM of the certificate authority of the server certificate; `null` for the public ones. */
  readonly certificateAuthority: string | null;
  /** Whether the proxy refuses every call to the origin. */
  readonly isBlocked: boolean;
}
