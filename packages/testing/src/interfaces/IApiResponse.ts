/**
 * One documented response of an operation.
 */
export interface IApiResponse {
  /**
   * The body's JSON Schema by media type; empty when the response has no
   * body. Each schema is self-contained: references to shared schemas
   * point to its `$defs`.
   */
  readonly content: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}
