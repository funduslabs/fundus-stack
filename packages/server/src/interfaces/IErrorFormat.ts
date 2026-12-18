/**
 * How an operation writes its errors: as a JSON:API error document, as an
 * OAuth error for the OAuth and OpenID Connect endpoints, or as an HTML page
 * for the browser endpoint that documents one.
 */
export interface IErrorFormat {
  /** `jsonApi` for `{ errors: [...] }`, `oauth` for `{ error, error_description }`, `html` for a page. */
  readonly kind: "jsonApi" | "oauth" | "html";
  /** Media type of the error body. */
  readonly contentType: string;
}
