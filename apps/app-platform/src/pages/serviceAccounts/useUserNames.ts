import type { User } from "@fundusstack/platform-sdk";
import { useUsers } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../hooks/useAllItems.ts";

/**
 * The users of the organisation, to pick and to name owners. Without
 * `platform.view_directory` the list is empty and owners show their id.
 */
export function useUserNames(): { readonly users: readonly User[]; readonly nameOf: (id: string) => string } {
  const users = useAllItems(useUsers());
  const names = new Map(users.map((user) => [user.id, user.displayName ?? user.email ?? user.id]));
  return { users, nameOf: (id) => names.get(id) ?? id };
}
