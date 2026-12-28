/** A user or service account and the teams it is in. */
export interface IPrincipalTeams {
  /** Id of the user or service account. */
  readonly id: string;
  /** Ids of the teams it is a direct member of. */
  readonly teamIds: readonly string[];
  /** Ids of the teams above these. */
  readonly ancestorIds: readonly string[];
}
