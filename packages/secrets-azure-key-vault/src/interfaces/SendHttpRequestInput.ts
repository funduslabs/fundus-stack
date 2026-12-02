/**
 * One request to Entra ID or Key Vault.
 */
export interface SendHttpRequestInput {
  /** The full URL. */
  readonly url: string;
  /** The HTTP method. */
  readonly method: "GET" | "POST";
  /** Request headers; values are checked before sending. */
  readonly headers?: Readonly<Record<string, string>>;
  /** A form body (`application/x-www-form-urlencoded`). */
  readonly form?: Readonly<Record<string, string>>;
  /** How long the request may take, in milliseconds. */
  readonly timeout: number;
  /** Who is called, for error messages: `Entra ID` or `Key Vault`. */
  readonly service: string;
  /** Cancels the request. */
  readonly signal?: AbortSignal | undefined;
}
