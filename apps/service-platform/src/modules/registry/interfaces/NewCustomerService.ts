/**
 * A customer service to register.
 */
export interface NewCustomerService {
  /** Id. */
  readonly id: string;
  /** Slug, `x-` and a name. */
  readonly slug: string;
  /** Base URL, `https`. */
  readonly url: string;
  /** PEM of the certificate authority of the server certificate. */
  readonly certificateAuthority: string;
  /** `active` or `disabled`. */
  readonly status: "active" | "disabled";
}
