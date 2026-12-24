/**
 * A request over HTTP/2 whose stream a scenario watches.
 */
export interface Http2Request {
  /** The status of the answer; rejects when the stream ends without one. */
  readonly status: Promise<number>;
  /** The body of the answer, once the stream is closed. */
  readonly closed: Promise<string>;
  /** Whether the stream is still open. */
  readonly isOpen: () => boolean;
  /** Ends the connection. */
  readonly close: () => void;
}
