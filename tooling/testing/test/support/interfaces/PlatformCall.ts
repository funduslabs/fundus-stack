/**
 * A call of the fake platform's API as the product.
 */
export interface PlatformCall {
  /** HTTP method. */
  readonly method: string;
  /** Path and query, with `{name}` placeholders. */
  readonly path: string;
  /** The bearer token. */
  readonly token: string;
  /** JSON body with `{name}` placeholders. */
  readonly body?: string;
  /** Further headers. */
  readonly headers?: Readonly<Record<string, string>>;
}
