import { type IComboboxOption, NavigationIcon, principalKey } from "@fundusstack/module-sdk/components";
import { useServiceAccounts } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import { useUserNames } from "./useUserNames.ts";

/**
 * Who can become a member of a team: the users but the deactivated ones, then the service accounts.
 *
 * @returns The options, each with the icon its kind has in the sidebar; `teamMemberOf` reads their values.
 */
export function useTeamMemberOptions(): IComboboxOption[] {
  const { users } = useUserNames();
  const serviceAccounts = useAllItems(useServiceAccounts());
  return [
    ...users
      .filter((user) => user.status !== "deactivated")
      .map((user) => ({
        value: principalKey({ type: "users", id: user.id }),
        label: user.displayName ?? user.id,
        icon: <NavigationIcon name={assigneeIconOf("users")} />,
        ...(user.email === undefined ? {} : { description: user.email, keywords: [user.email] }),
      })),
    ...serviceAccounts.map((account) => ({
      value: principalKey({ type: "service-accounts", id: account.id }),
      label: account.name ?? account.id,
      icon: <NavigationIcon name={assigneeIconOf("service-accounts")} />,
      ...(account.description ? { description: account.description } : {}),
    })),
  ];
}
