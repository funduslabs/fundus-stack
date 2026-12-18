/**
 * One HTTP request to a target's resource or authorization server.
 */
export interface ISendOAuthRequestArgs {
  /** The checked URL. */
  readonly url: URL;
  /** `GET` for metadata, `POST` for everything else. */
  readonly method: "GET" | "POST";
  /** A form body (token and revocation endpoints). */
  readonly form?: URLSearchParams;
  /** A JSON body (registration endpoint). */
  readonly json?: unknown;
  /** Extra headers, e.g. client authentication. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Cancels the request. */
  readonly signal?: AbortSignal | undefined;
}
