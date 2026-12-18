/**
 * Relationships of one user that `include` may name; others are ignored.
 */
export const singleUserIncludes: readonly string[] = [
  "teams",
  "roles",
  "permissions",
  "effectivePermissions",
] as const;
