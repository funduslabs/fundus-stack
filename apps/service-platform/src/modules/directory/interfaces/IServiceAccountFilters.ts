/**
 * The filters of `GET /organization/service-accounts`; an empty list matches all.
 */
export interface IServiceAccountFilters {
  /** Ids the principal may see (SpiceDB); only these are read. */
  readonly visibleIds: readonly string[];
  /** `filter[status]`: `active` or `suspended` as shown (expired accounts are `suspended`). */
  readonly statuses: readonly string[];
  /** `filter[owner]`: user ids. */
  readonly ownerIds: readonly string[];
  /** `filter[search]`: text in name or description. */
  readonly search?: string;
  /** The time expiry is compared with. */
  readonly now: Date;
}
