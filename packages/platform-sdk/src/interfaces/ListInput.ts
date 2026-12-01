/** Input of every list: its filter and the page size. */
export interface ListInput<TFilter> {
  /** `filter[…]` parameters; list values match any of them. */
  readonly filter?: TFilter;
  /** Items per request; default the platform's. */
  readonly pageSize?: number;
}
