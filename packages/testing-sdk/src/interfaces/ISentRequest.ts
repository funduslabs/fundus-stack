/**
 * A request a scenario sent to the service.
 */
export interface ISentRequest {
  /** HTTP method. */
  readonly method: string;
  /** Value of the `Host` header: the base host or a tenant host. */
  readonly host: string;
  /** Path and query string. */
  readonly path: string;
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string>>;
  /** Raw body, if any. */
  readonly body?: string;
}
