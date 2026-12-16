/** One path of the platform's OpenAPI document. */
export interface OperationTemplate {
  /** The segments of the path template; `undefined` where it has a parameter. */
  readonly segments: readonly (string | undefined)[];
  /** Whether each method (lower case) takes the gateway's JWT. */
  readonly methods: ReadonlyMap<string, boolean>;
}
