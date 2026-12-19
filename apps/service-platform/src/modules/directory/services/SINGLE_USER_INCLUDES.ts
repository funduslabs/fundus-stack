/**
 * Relationships of one user that `include` may name; others are ignored.
 */
export const SINGLE_USER_INCLUDES: readonly string[] = [
  "teams",
  "roles",
  "permissions",
  "effectivePermissions",
] as const;
