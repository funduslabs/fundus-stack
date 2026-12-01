/**
 * Whether a SpiceDB `permissionship` grants the permission. Conditional
 * answers (missing caveat context) do not.
 */
export function hasPermission(permissionship: string | undefined): boolean {
  return permissionship === "PERMISSIONSHIP_HAS_PERMISSION";
}
