import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import { usePermissions } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";

/**
 * The permissions of the platform and its products that can be given.
 *
 * @returns The options, each with what the permission allows below its name; a search also finds its id.
 */
export function usePermissionOptions(): IComboboxOption[] {
  const permissions = useAllItems(usePermissions());
  return permissions.map((permission) => ({
    value: permission.id,
    label: permission.name ?? permission.id,
    keywords: [permission.id],
    ...(permission.description ? { description: permission.description } : {}),
  }));
}
