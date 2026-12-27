/**
 * What `sendHttpRequest` sends.
 */
export interface ISendHttpRequestArgs {
  /** Port on 127.0.0.1 to connect to. */
  readonly port: number;
  /** Value of the `Host` header. */
  readonly host: string;
  /** HTTP method. */
  readonly method: string;
  /** Path and query string. */
  readonly path: string;
  /** Request headers. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Raw body. */
  readonly body?: string;
}
