/**
 * The filters of `GET /identity-providers`; an empty list matches all.
 */
export interface IIdentityProviderFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
}
