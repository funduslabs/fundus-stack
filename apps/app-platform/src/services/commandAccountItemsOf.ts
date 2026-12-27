import type { ICommandMenuItem } from "@fundusstack/module-sdk/components";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";
import type { ITour } from "../interfaces/ITour.ts";

/**
 * What the user menu offers: the user's profile, applications, the tours of the modules and signing out.
 *
 * @param host The host's state.
 * @param tours The tours the user can start.
 * @param go Opens a path of the console.
 * @returns The items of the command menu.
 */
export function commandAccountItemsOf(
  { i18n, signOut }: IHostContextValue,
  tours: readonly ITour[],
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
    ...tours.map(({ key, title, moduleName, start }) => ({
      id: `account:tour:${key}`,
      label: title,
      description: moduleName,
      icon: "flag",
      onSelect: start,
    })),
    { id: "account:sign-out", label: i18n.t("shell.signOut"), icon: "lock", onSelect: signOut },
  ];
}
