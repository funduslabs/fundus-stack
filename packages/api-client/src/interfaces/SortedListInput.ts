import type { ListInput } from "./ListInput.ts";

/** Input of a list that can be sorted. */
export interface SortedListInput<TFilter> extends ListInput<TFilter> {
  /** Comma-separated fields, `-` for descending, e.g. `-createdAt`. */
  readonly sort?: string;
}
