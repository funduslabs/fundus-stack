/**
 * The pagination members of a validated list query.
 */
export interface IPageQuery {
  /** `page[size]`, with the default applied by the query schema. */
  readonly "page[size]"?: number;
  /** `page[after]` as sent. */
  readonly "page[after]"?: string | undefined;
  /** `page[before]` as sent. */
  readonly "page[before]"?: string | undefined;
}
