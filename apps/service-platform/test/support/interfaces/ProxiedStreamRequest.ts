import type { ISentRequest } from "@fundusstack/testing-sdk/steps";

/**
 * A request whose streamed answer is read through the proxy.
 */
export interface ProxiedStreamRequest {
  /** Port of the service. */
  readonly port: number;
  /** The request, with the client's headers. */
  readonly request: ISentRequest;
  /** Closes the connection once this many events arrived; absent, the stream is read to its end. */
  readonly closeAfterEvents?: number;
  /** Closes the connection after this many milliseconds, answered or not. */
  readonly closeAfterMs?: number;
}
