/** What an `openapi-fetch` request resolves to, read without the generated body types. */
export interface IJsonApiAnswer {
  /** The body of a success answer. */
  readonly data?: unknown;
  /** The body of an error answer. */
  readonly error?: unknown;
  /** The answer. */
  readonly response: Response;
}
