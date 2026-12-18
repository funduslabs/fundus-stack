import type { IPageQuery } from "./IPageQuery.ts";

/**
 * The pagination and sort members of a validated list query.
 */
export interface IListQuery extends IPageQuery {
  /** `sort` as sent, e.g. `-createdAt,email`. */
  readonly sort?: string | undefined;
}
