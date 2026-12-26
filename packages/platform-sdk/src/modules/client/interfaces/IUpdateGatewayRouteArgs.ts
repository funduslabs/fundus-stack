/** Changes of a gateway route; attributes left out stay as they are, the target never changes. */
export interface IUpdateGatewayRouteArgs {
  /** The `etag` of the route as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new URL the gateway forwards requests of the route to. */
  readonly url?: string;
  /** `null` for a public authority. */
  readonly certificateAuthority?: string | null;
  /** Switches the route on or off; the gateway takes it with the next call. */
  readonly isEnabled?: boolean;
}
