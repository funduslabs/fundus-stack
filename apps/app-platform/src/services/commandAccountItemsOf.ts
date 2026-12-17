import type { ICommandMenuItem } from "@fundusstack/ui";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";

/**
 * What the user menu offers: the user's profile, applications and signing out.
 *
 * @param host The host's state.
 * @param go Opens a path of the console.
 * @returns The items of the command menu.
 */
export function commandAccountItemsOf(
  { i18n, signOut }: IHostContextValue,
  go: IOpenPath,
): ICommandMenuItem[] {
  return [
    { id: "account:profile", label: i18n.t("shell.profile"), icon: "user", onSelect: go("/account/profile") },
    {
      id: "account:applications",
      label: i18n.t("shell.myApplications"),
      icon: "app-window",
      onSelect: go("/account/applications"),
    },
    { id: "account:sign-out", label: i18n.t("shell.signOut"), icon: "lock", onSelect: signOut },
  ];
}
