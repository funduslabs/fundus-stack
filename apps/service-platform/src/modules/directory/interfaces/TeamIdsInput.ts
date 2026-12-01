/**
 * Names several teams of the request's tenant.
 */
export interface TeamIdsInput {
  /** Ids of the teams, `tea_…`. */
  readonly teamIds: readonly string[];
}
