/**
 * The filters of `GET /organization/customer-services`; an empty list matches all.
 */
export interface CustomerServiceFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
