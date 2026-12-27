/** What the client of a secret source sets on a request besides the URL. */
export interface ISecretSourceFetchInit {
  /** `GET` or `POST`. */
  readonly method: string;
  /** Authorization, accept and, for `POST`, content type. */
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON:API document of a `POST`. */
  readonly body?: string;
  /** Always `manual`: a redirect is never followed, so the token never leaves the source. */
  readonly redirect: "manual";
  /** Ends the request at the timeout or when the caller cancels. */
  readonly signal: AbortSignal;
}
