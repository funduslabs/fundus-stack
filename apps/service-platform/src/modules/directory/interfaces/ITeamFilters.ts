/**
 * The filters of `GET /organization/teams`; an empty list matches all.
 */
export interface ITeamFilters {
  /**
   * Ids the principal may see (SpiceDB `LookupResources`); only these are
   * read. `undefined` reads every row of the tenant, which the caller then
   * checks in bulk.
   */
  readonly visibleIds: readonly string[] | undefined;
  /** `filter[id]`. */
  readonly ids: readonly string[];
  /** `filter[parent]`: parent ids; `null` for top-level teams. */
  readonly parents: readonly string[];
  /** `filter[externalId]`. */
  readonly externalIds: readonly string[];
  /** `filter[managedBy]`; `null` for teams managed in the platform. */
  readonly managedBy: readonly string[];
  /** `filter[search]`: text in the name. */
  readonly search?: string;
  /** `filter[nameOrMember]`: text in the name, or in the name or email of a direct member. */
  readonly nameOrMember?: string;
}
