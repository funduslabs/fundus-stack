/**
 * A response as the steps see it.
 */
export interface IReceivedResponse {
  /** HTTP status code. */
  readonly status: number;
  /** Response headers by lower-case name; repeated headers joined with `, `. */
  readonly headers: Readonly<Record<string, string>>;
  /** Every `Set-Cookie` header, as sent. */
  readonly cookies: readonly string[];
  /** Raw body. */
  readonly text: string;
  /** Parsed body when the content type is JSON (`application/*json`). */
  readonly json?: unknown;
}
