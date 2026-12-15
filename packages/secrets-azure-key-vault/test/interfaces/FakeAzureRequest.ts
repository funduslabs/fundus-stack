/**
 * A request the fake Entra ID or Key Vault of the unit tests received.
 */
export interface FakeAzureRequest {
  /** The HTTP method. */
  readonly method: string;
  /** Path and query. */
  readonly url: string;
  /** The request headers, names in lower case. */
  readonly headers: Readonly<Record<string, string>>;
  /** The form fields of the body. */
  readonly form: Readonly<Record<string, string>>;
}
