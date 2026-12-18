/** The relationships of a team that `include` may name. */
export const teamIncludes: readonly string[] = [
  "members",
  "parent",
  "subteams",
  "roles",
  "permissions",
] as const;
