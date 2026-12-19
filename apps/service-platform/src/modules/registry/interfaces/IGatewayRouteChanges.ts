/**
 * Columns of a gateway route to set; absent ones stay.
 */
export interface IGatewayRouteChanges {
  /** Base URL of the target. */
  readonly url?: string;
  /** PEM of the certificate authority; `null` for a public one. */
  readonly certificateAuthority?: string | null;
  /** Whether the gateway forwards calls. */
  readonly isEnabled?: boolean;
}
