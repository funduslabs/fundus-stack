/**
 * A customer service to register.
 */
export interface INewCustomerService {
  /** Id. */
  readonly id: string;
  /** Slug, `x-` and a name. */
  readonly slug: string;
  /** Name for the administration. */
  readonly name: string;
  /** Base URL, `https`. */
  readonly url: string;
  /** PEM of the certificate authority of the server certificate. */
  readonly certificateAuthority: string;
  /** The service account that delivers its events, or `null`. */
  readonly serviceAccountId: string | null;
  /** `active` or `disabled`. */
  readonly status: "active" | "disabled";
}
