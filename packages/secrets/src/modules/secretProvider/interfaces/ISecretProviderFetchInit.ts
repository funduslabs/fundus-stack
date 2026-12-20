/** What the client of the secret provider sets on its one request besides the URL. */
export interface ISecretProviderFetchInit {
  /** Always `POST`. */
  readonly method: string;
  /** Authorization, accept and content type. */
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON:API document with the reference. */
  readonly body: string;
  /** Always `manual`: a redirect is never followed, so the token never leaves the provider. */
  readonly redirect: "manual";
  /** Ends the request at the timeout or when the caller cancels. */
  readonly signal: AbortSignal;
}
