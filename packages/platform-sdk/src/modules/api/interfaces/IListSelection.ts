/** Input of every list: its filter and the page size. */
export interface IListSelection<TFilter> {
  /** `filter[…]` parameters; list values match any of them. */
  readonly filter?: TFilter;
  /** Items per request; default the service's. */
  readonly pageSize?: number;
}
