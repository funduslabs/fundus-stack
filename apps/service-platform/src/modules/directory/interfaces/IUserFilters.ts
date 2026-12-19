/**
 * The filters of `GET /organization/users`; an empty list matches all.
 */
export interface IUserFilters {
  /** Ids the principal may see (SpiceDB); only these are read. */
  readonly visibleIds: readonly string[];
  /** `filter[id]`. */
  readonly ids: readonly string[];
  /** `filter[status]`. */
  readonly statuses: readonly string[];
  /** `filter[email]`, lower case. */
  readonly emails: readonly string[];
  /** `filter[externalId]`. */
  readonly externalIds: readonly string[];
  /** `filter[managedBy]`; `null` for users managed in the platform. */
  readonly managedBy: readonly string[];
  /** `filter[search]`: text in display name or email. */
  readonly search?: string;
}
