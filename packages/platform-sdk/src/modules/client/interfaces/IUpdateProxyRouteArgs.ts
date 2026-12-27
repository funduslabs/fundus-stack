/** Changes of a proxy route; attributes left out stay as they are, the target never changes. */
export interface IUpdateProxyRouteArgs {
  /** The `etag` of the route as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new URL the proxy forwards requests of the route to. */
  readonly url?: string;
  /** `null` for a public authority. */
  readonly certificateAuthority?: string | null;
  /** Switches the route on or off; the proxy takes it with the next call. */
  readonly isEnabled?: boolean;
}
