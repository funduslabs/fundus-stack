/**
 * How the fake Vault of the unit tests answers a request.
 */
export interface FakeVaultAnswer {
  /** The HTTP status. */
  readonly status: number;
  /** The JSON body. */
  readonly body?: unknown;
  /** Extra response headers. */
  readonly headers?: Record<string, string>;
  /** Sends the headers and part of the body, then never finishes. */
  readonly stall?: boolean;
}
