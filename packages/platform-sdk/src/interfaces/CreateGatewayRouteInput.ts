/** A gateway route to register, below the slug of the calling service. */
export interface CreateGatewayRouteInput {
  /** Name of the target: lower-case letters, digits and hyphens, starting with a letter; never changes. */
  readonly target: string;
  /** Base URL of the target: `https`, without user name, password, query or fragment. */
  readonly url: string;
  /** PEM of the certificate authority of the target's server certificate; a public one when left out. */
  readonly certificateAuthority?: string;
  /** Off by default: the gateway answers `404` until the route is switched on. */
  readonly isEnabled?: boolean;
}
