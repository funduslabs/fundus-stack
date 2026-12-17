/**
 * What a change makes stale, as query keys below `platformQueryKey(scope)`:
 * only those are read again, not every answer of the platform.
 */
export const CHANGES = {
  /** A team created, renamed or deleted (deleting takes its assignments with it). */
  teams: [["teams"], ["organization"], ["roles", "assignees"], ["permissions", "assignees"]],
  /** Members added to or removed from a team. */
  members: [
    ["teams", "members"],
    ["organization", "names"],
  ],
  /** Roles or permissions given or taken. */
  access: [["organization"], ["roles", "assignees"], ["permissions", "assignees"]],
  /** A role created, changed or deleted. */
  roles: [["roles"], ["organization"]],
} as const satisfies Record<string, readonly (readonly string[])[]>;
