/** An answer of the fake secret source. */
export interface ISecretSourceAnswer {
  /** The HTTP status code. */
  readonly status: number;
  /** Headers besides the content type. */
  readonly headers?: Readonly<Record<string, string>>;
  /** The JSON body. */
  readonly body: unknown;
}
