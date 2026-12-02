/**
 * A request as the sample product's routes read it.
 */
export interface SampleRequest {
  /** `<METHOD> <path>` without the query string. */
  readonly route: string;
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  /** The raw body. */
  readonly body: string;
}
