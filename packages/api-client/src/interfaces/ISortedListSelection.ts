import type { IListSelection } from "./IListSelection.ts";

/** Input of a list that can be sorted. */
export interface ISortedListSelection<TFilter> extends IListSelection<TFilter> {
  /** Comma-separated fields, `-` for descending, e.g. `-createdAt`. */
  readonly sort?: string;
}
