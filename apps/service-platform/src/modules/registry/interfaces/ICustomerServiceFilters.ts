/**
 * The filters of `GET /organization/customer-services`; an empty list matches all.
 */
export interface ICustomerServiceFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
