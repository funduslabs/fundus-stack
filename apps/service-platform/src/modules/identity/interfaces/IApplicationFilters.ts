/**
 * The filters of `GET /organization/applications`; empty lists match all.
 */
export interface IApplicationFilters {
  /** `filter[status]`. */
  readonly statuses: readonly string[];
  /** `filter[search]`: part of the client name. */
  readonly search?: string;
}
