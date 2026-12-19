/** The relationships of a team that `include` may name. */
export const TEAM_INCLUDES: readonly string[] = [
  "members",
  "parent",
  "subteams",
  "roles",
  "permissions",
] as const;
