import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import { useRoles } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";

/**
 * The roles that can be given, by name: every role but the built-in `member`, which everybody holds.
 *
 * @returns The options, each with the role's description below its name.
 */
export function useRoleOptions(): IComboboxOption[] {
  const roles = useAllItems(useRoles({ sort: "name", pageSize: 200 }));
  return roles
    .filter((role) => role.builtIn !== "member")
    .map((role) => ({
      value: role.id,
      label: role.name ?? role.id,
      ...(role.description ? { description: role.description } : {}),
    }));
}
