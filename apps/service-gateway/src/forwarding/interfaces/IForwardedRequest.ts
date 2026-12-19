/** What the gateway sends to a service for a request: method, headers and body. */
export interface IForwardedRequest {
  /** The HTTP method, as the client sent it or as the gateway replaced it. */
  readonly method: string;
  /** The headers sent to the service, without the hop-by-hop and withheld ones. */
  readonly headers: Readonly<Record<string, string>>;
  /** The body, or `null` without one. */
  readonly body: ReadableStream<Uint8Array> | null;
}
