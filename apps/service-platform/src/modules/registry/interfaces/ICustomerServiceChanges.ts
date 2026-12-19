/**
 * Columns of a customer service to set; absent ones stay.
 */
export interface ICustomerServiceChanges {
  /** Base URL. */
  readonly url?: string;
  /** PEM of the certificate authority. */
  readonly certificateAuthority?: string;
  /** The service account that delivers its events; `null` for none. */
  readonly serviceAccountId?: string | null;
  /** `active` or `disabled`. */
  readonly status?: "active" | "disabled";
  /** `null` makes the manifest due at once, after a new URL or authority. */
  readonly manifestCheckedAt?: null;
}
