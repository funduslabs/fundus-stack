/**
 * A gateway route to register.
 */
export interface INewGatewayRoute {
  /** Id. */
  readonly id: string;
  /** Slug of the service that registers it. */
  readonly service: string;
  /** Name of the target. */
  readonly target: string;
  /** Base URL of the target, `https`. */
  readonly url: string;
  /** PEM of the certificate authority of the target's server certificate, or `null` for a public one. */
  readonly certificateAuthority: string | null;
  /** Whether the gateway forwards calls. */
  readonly isEnabled: boolean;
}
