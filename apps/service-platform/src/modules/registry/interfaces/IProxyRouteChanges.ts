/**
 * Columns of a proxy route to set; absent ones stay.
 */
export interface IProxyRouteChanges {
  /** Base URL of the target. */
  readonly url?: string;
  /** PEM of the certificate authority; `null` for a public one. */
  readonly certificateAuthority?: string | null;
  /** Whether the proxy forwards calls. */
  readonly isEnabled?: boolean;
}
