import { useUsers } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { IUserNames } from "../interfaces/IUserNames.ts";

/**
 * The users of the organisation, to pick and to name owners. Without
 * `platform.view_directory` the list is empty and owners show their id.
 *
 * @returns The users and their names by id.
 */
export function useUserNames(): IUserNames {
  const users = useAllItems(useUsers());
  const names = new Map(users.map((user) => [user.id, user.displayName ?? user.email ?? user.id]));
  return { users, nameOf: (id) => names.get(id) ?? id };
}
