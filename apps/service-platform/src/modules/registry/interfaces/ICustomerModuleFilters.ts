/**
 * The filters of `GET /organization/customer-modules`; an empty list matches all.
 */
export interface ICustomerModuleFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
