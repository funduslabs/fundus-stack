/**
 * What a change makes stale, as query keys below `platformQueryKey(scope)`:
 * only those are read again, not every answer of the platform.
 */
export const CHANGES = {
  /** A team created, renamed or deleted (deleting takes its assignments with it). */
  teams: [
    ["teams"],
    ["organization"],
    ["roles", "all"],
    ["roles", "assignees"],
    ["permissions", "assignees"],
  ],
  /** Members added to or removed from a team; the list of the teams counts them. */
  members: [
    ["teams", "list"],
    ["teams", "members"],
    ["organization", "names"],
  ],
  /** Roles or permissions given or taken; the lists of the roles, the teams and their members show them. */
  access: [
    ["organization"],
    ["teams", "list"],
    ["teams", "members"],
    ["roles", "all"],
    ["roles", "assignees"],
    ["permissions", "assignees"],
  ],
  /** A role created, changed or deleted; the list of the teams counts what its roles confer. */
  roles: [["roles"], ["organization"], ["teams", "list"], ["teams", "members"]],
} as const satisfies Record<string, readonly (readonly string[])[]>;
