/** How much access a team confers on its members. */
export interface ITeamAccessCounts {
  /** Roles given to the team, or to a team above it with `shouldIncludeSubteams`. */
  readonly roles: number;
  /** Permissions of these roles and those given without a role, each counted once. */
  readonly permissions: number;
}
