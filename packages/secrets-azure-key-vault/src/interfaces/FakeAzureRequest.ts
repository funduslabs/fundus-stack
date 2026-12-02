import type { IncomingMessage } from "node:http";

/**
 * A request the fake Entra ID or Key Vault of the unit tests received.
 */
export interface FakeAzureRequest {
  /** The HTTP method. */
  readonly method: string;
  /** Path and query. */
  readonly url: string;
  /** The request headers, names in lower case. */
  readonly headers: IncomingMessage["headers"];
  /** The form fields of the body. */
  readonly form: Readonly<Record<string, string>>;
}
