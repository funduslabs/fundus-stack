import type { IPermission } from "@fundusstack/platform-sdk";
import type { IPermissionGroup } from "../interfaces/IPermissionGroup.ts";
import { namespaceOf } from "./namespaceOf.ts";

/**
 * Permissions grouped by namespace, the platform's first and then the
 * products' in alphabetical order; inside a group in the catalogue's order.
 *
 * @param permissions The permissions in the catalogue's order.
 * @returns One group per namespace.
 */
export function groupPermissions(permissions: readonly IPermission[]): readonly IPermissionGroup[] {
  const groups = new Map<string, readonly IPermission[]>();
  for (const permission of permissions) {
    const namespace = namespaceOf(permission);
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
