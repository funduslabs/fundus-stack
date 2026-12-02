/**
 * How the fake Entra ID and Key Vault of the unit tests answer a request.
 */
export interface FakeAzureAnswer {
  /** The HTTP status. */
  readonly status: number;
  /** The JSON body. */
  readonly body?: unknown;
  /** Extra response headers. */
  readonly headers?: Record<string, string>;
  /** Answers only after this many milliseconds. */
  readonly delay?: number;
  /** Sends the headers and part of the body, then never finishes. */
  readonly stall?: boolean;
}
