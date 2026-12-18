/**
 * What {@link createJsonResponse} needs.
 */
export interface ICreateJsonResponseArgs {
  /** HTTP status. */
  readonly status: number;
  /** Value serialised as the JSON body. */
  readonly body: unknown;
  /** Media type of the body, e.g. `application/vnd.api+json`. */
  readonly contentType: string;
  /** Further response headers. */
  readonly headers?: Readonly<Record<string, string>>;
}
