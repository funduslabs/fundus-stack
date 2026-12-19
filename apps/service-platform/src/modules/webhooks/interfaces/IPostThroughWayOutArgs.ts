/** A delivery that leaves through the way out of the gateway. */
export interface IPostThroughWayOutArgs {
  /** The way out (`platform.wayOut.url`). */
  readonly wayOutUrl: string;
  /** The tenant of the delivery. */
  readonly tenantId: string;
  /** Endpoint URL. */
  readonly url: string;
  /** The headers of the request. */
  readonly headers: Readonly<Record<string, string>>;
  /** The body of the request. */
  readonly body: string;
}
