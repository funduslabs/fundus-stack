/**
 * What `POST /gateway-routes` asks for.
 */
export interface ICreateGatewayRouteArgs {
  /** Name of the target. */
  readonly target: string;
  /** Base URL of the target. */
  readonly url: string;
  /** PEM of the certificate authority of the target's server certificate; a public one when absent. */
  readonly certificateAuthority?: string | undefined;
  /** Whether the gateway forwards calls; off when absent. */
  readonly isEnabled?: boolean | undefined;
}
