import type { IncomingMessage } from "node:http";

/**
 * A request the fake Vault of the unit tests received.
 */
export interface FakeVaultRequest {
  /** The HTTP method. */
  readonly method: string;
  /** Path and query. */
  readonly url: string;
  /** The request headers, names in lower case. */
  readonly headers: IncomingMessage["headers"];
  /** The parsed JSON body; `undefined` when there is none. */
  readonly body: unknown;
}
