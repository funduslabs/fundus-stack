/**
 * The filters of `GET /organization/roles`; an empty list matches all.
 */
export interface IRoleFilters {
  /** `filter[builtIn]`: `owner`, `admin`, `member`, `none` for custom roles. */
  readonly builtIn: readonly string[];
  /** `filter[permission]`: roles that contain any of these permissions. */
  readonly permissions: readonly string[];
  /** `filter[search]`: text in the name. */
  readonly search?: string;
}
