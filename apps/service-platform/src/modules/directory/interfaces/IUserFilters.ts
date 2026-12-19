/**
 * The filters of `GET /organization/users`; an empty list matches all.
 */
export interface IUserFilters {
  /**
   * Ids the principal may see (SpiceDB `LookupResources`); only these are
   * read. `undefined` reads every row of the tenant, which the caller then
   * checks in bulk.
   */
  readonly visibleIds: readonly string[] | undefined;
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
