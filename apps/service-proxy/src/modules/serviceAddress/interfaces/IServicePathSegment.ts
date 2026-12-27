/** One segment of a path template. */
export interface IServicePathSegment {
  /**
   * `literal` for a fixed text, `parameter` for one whole parameter (`{id}`),
   * `partial` for a text with a parameter in it (`{id}:cancel`, `{id}.pdf`).
   */
  readonly kind: "literal" | "parameter" | "partial";
  /** The text before the first parameter: the whole one of a literal segment, else possibly empty. */
  readonly prefix: string;
  /** The text after the last parameter; empty for a literal segment. */
  readonly suffix: string;
}
