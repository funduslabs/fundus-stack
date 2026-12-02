import type { IncomingHttpHeaders } from "node:http";

/**
 * A request the stub authorization server of the tests received.
 */
export interface StubOAuthRequest {
  /** HTTP method. */
  readonly method: string;
  /** Path and query. */
  readonly path: string;
  /** Request headers. */
  readonly headers: IncomingHttpHeaders;
  /** The form body; empty for JSON or no body. */
  readonly form: URLSearchParams;
  /** The JSON body, if any. */
  readonly json: unknown;
}
