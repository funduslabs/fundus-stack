/**
 * The namespace of a permission: the one the platform names, else the part
 * of its id before the first dot (`data-catalog` of `data-catalog.use`).
 *
 * @param permission The permission, or its linkage while it is unknown.
 * @returns `platform`, a product's slug, or an empty string.
 */
export function namespaceOf(permission: { readonly id: string; readonly namespace?: string }): string {
  return permission.namespace ?? permission.id.split(".")[0] ?? "";
}
