/**
 * Columns of a customer service to set; absent ones stay.
 */
export interface CustomerServiceChanges {
  /** Base URL. */
  readonly url?: string;
  /** PEM of the certificate authority. */
  readonly certificateAuthority?: string;
  /** `active` or `disabled`. */
  readonly status?: "active" | "disabled";
}
