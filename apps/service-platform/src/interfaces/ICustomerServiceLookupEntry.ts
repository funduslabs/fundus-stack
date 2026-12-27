/**
 * A customer service as `service-proxy` looks it up to reach it.
 */
export interface ICustomerServiceLookupEntry {
  /** Slug, `x-` and a name. */
  readonly slug: string;
  /** Base URL, `https`. */
  readonly url: string;
  /** PEM of the certificate authority of the server certificate. */
  readonly certificateAuthority: string;
  /**
   * `active`, or `disabled`: the proxy forwards no call to a disabled service, nor to one that has no valid
   * manifest yet.
   */
  readonly status: "active" | "disabled";
}
