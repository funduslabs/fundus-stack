/** What the gateway sends to a service for a request: method, headers and body. */
export interface IForwardedRequest {
  readonly method: string;
  readonly headers: Readonly<Record<string, string>>;
  /** The body, or `null` without one. */
  readonly body: ReadableStream<Uint8Array> | null;
}
