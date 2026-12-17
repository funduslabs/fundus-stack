/**
 * The linkage of permissions by id, for a role's `permissions` relationship.
 *
 * @param ids The permission ids.
 * @returns The linkage.
 */
export function permissionLinkageOf(
  ids: readonly string[],
): readonly { readonly type: "permissions"; readonly id: string }[] {
  return ids.map((id) => ({ type: "permissions", id }));
}
