import type { PageQuery } from "./PageQuery.ts";

/**
 * The pagination and sort members of a validated list query.
 */
export interface ListQuery extends PageQuery {
  /** `sort` as sent, e.g. `-createdAt,email`. */
  readonly sort?: string | undefined;
}
