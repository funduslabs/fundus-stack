import type { Permission } from "@funduslabs/platform-sdk";

/** The permissions of one namespace. */
interface PermissionGroup {
  /** `platform` or a product's namespace, e.g. `mcp_gateway`. */
  readonly namespace: string;
  readonly permissions: readonly Permission[];
}

/**
 * Permissions grouped by namespace, the platform's first and then the
 * products' in alphabetical order; inside a group in the catalogue's order.
 */
export function groupPermissions(permissions: readonly Permission[]): PermissionGroup[] {
  const groups = new Map<string, Permission[]>();
  for (const permission of permissions) {
    const namespace = permission.namespace ?? permission.id.split(".")[0] ?? "";
    groups.set(namespace, [...(groups.get(namespace) ?? []), permission]);
  }
  return [...groups]
    .map(([namespace, inNamespace]) => ({ namespace, permissions: inNamespace }))
    .toSorted((left, right) =>
      left.namespace === "platform"
        ? -1
        : right.namespace === "platform"
          ? 1
          : left.namespace.localeCompare(right.namespace),
    );
}
