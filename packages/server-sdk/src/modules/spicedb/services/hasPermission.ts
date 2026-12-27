/**
 * Whether a SpiceDB `permissionship` grants the permission. Conditional
 * answers (missing caveat context) do not.
 *
 * @param permissionship - The `permissionship` value of a SpiceDB answer, absent when the answer carries none.
 * @returns `true` only for a definite grant.
 */
export function hasPermission(permissionship: string | undefined): boolean {
  return permissionship === "PERMISSIONSHIP_HAS_PERMISSION";
}
