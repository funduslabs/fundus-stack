/**
 * What the parsers of `sort` and `include` need.
 */
export interface ListParameterInput {
  /** The parameter as sent, comma-separated; absent when not sent. */
  readonly value: string | undefined;
  /** The fields or relationship paths the operation declares. */
  readonly allowed: readonly string[];
}
