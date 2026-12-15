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
  /** Never answers, so the request runs into its timeout. */
  readonly stall?: boolean;
  /** Sends the headers, then fails the body with this error, as a broken connection would. */
  readonly failBody?: Error;
}
