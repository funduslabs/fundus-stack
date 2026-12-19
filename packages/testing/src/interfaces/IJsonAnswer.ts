/**
 * What `sendJson` writes.
 */
export interface IJsonAnswer {
  /** HTTP status. */
  readonly status: number;
  /** The body, serialised as JSON; none when absent. */
  readonly body?: unknown;
  /** Media type; `application/vnd.api+json` when absent. */
  readonly contentType?: string;
  /** Further headers. */
  readonly headers?: Readonly<Record<string, string>>;
}
