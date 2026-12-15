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
  /** Never answers, so the request runs into its timeout. */
  readonly stall?: boolean;
  /** Sends the headers, then fails the body with this error, as a broken connection would. */
  readonly failBody?: Error;
}
