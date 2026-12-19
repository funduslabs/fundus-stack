/**
 * The filters of `GET /organization/teams`; an empty list matches all.
 */
export interface ITeamFilters {
  /** Ids the principal may see (SpiceDB); only these are read. */
  readonly visibleIds: readonly string[];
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
}
