/**
 * How an operation writes its errors: as a JSON:API error document, or as an
 * OAuth error for the OAuth and OpenID Connect endpoints.
 */
export interface ErrorFormat {
  /** `jsonApi` for `{ errors: [...] }`, `oauth` for `{ error, error_description }`. */
  readonly kind: "jsonApi" | "oauth";
  /** Media type of the error body. */
  readonly contentType: string;
}
