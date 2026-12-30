import { type IComboboxOption, NavigationIcon } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import { useUserNames } from "./useUserNames.ts";

/**
 * The users who can own a service account: the active users, and the
 * signed-in user also without `platform.view_directory`.
 *
 * @returns The options of the owner's field, each with the icon users have in the sidebar.
 */
export function useOwnerOptions(): IComboboxOption[] {
  const { session } = useHost();
  const { users } = useUserNames();
  const ownUserId = session.principal.type === "user" ? session.principal.id : null;
  const icon = <NavigationIcon name={assigneeIconOf("users")} />;
  return [
    ...users
      .filter((user) => user.status !== "deactivated")
      .map((user) => ({
        value: user.id,
        label: user.displayName ?? user.id,
        icon,
        ...(user.email === undefined ? {} : { description: user.email, keywords: [user.email] }),
      })),
    ...(ownUserId === null || users.some((user) => user.id === ownUserId)
      ? []
      : [{ value: ownUserId, label: session.principal.displayName, icon }]),
  ];
}
