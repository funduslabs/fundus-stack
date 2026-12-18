/** A request the stub product received, read whole. */
export interface IncomingRequest {
  /** HTTP method. */
  readonly method: string;
  /** The `Host` header. */
  readonly host: string;
  /** Path and query string. */
  readonly path: string;
  /** Headers by lower-case name, repeated ones joined. */
  readonly headers: Readonly<Record<string, string>>;
  /** Raw body. */
  readonly body?: string;
}
