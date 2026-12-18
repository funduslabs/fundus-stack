/** The request `createWayOutFetch` sends to the gateway itself. */
export interface IWayOutTransportInit {
  /** The method of the call. */
  readonly method: string;
  /** The headers of the call and those of the way out. */
  readonly headers: Record<string, string>;
  /** The body of the call. */
  readonly body?: string | Uint8Array<ArrayBuffer> | ReadableStream<Uint8Array>;
  /** Cancels the request and its answer. */
  readonly signal?: AbortSignal;
  /** Always `manual`: a redirect the target answered must not be followed by the service. */
  readonly redirect: "manual";
  /** `half` with a body that is a stream. */
  readonly duplex?: "half";
}
