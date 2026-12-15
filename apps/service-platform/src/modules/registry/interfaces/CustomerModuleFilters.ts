/**
 * The filters of `GET /organization/customer-modules`; an empty list matches all.
 */
export interface CustomerModuleFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
