import type { ICommandMenuItem } from "@fundusstack/module-sdk/components";
import type { ICommandAccountItemsOfArgs } from "../interfaces/ICommandAccountItemsOfArgs.ts";

/**
 * What the user menu offers: the user's profile, applications, the tours of the modules, the help and signing out.
 *
 * @param args See {@link ICommandAccountItemsOfArgs}.
 * @returns The items of the command menu.
 */
export function commandAccountItemsOf(args: ICommandAccountItemsOfArgs): ICommandMenuItem[] {
  const { host, tours, support, openAccount } = args;
  const { i18n, signOut } = host;
  return [
    {
      id: "account:profile",
      label: i18n.t("shell.profile"),
      icon: "user",
      onSelect: () => openAccount("profile"),
    },
    {
      id: "account:applications",
      label: i18n.t("shell.myApplications"),
      icon: "app-window",
      onSelect: () => openAccount("applications"),
    },
    ...tours.map(({ key, title, moduleName, start }) => ({
      id: `account:tour:${key}`,
      label: title,
      description: moduleName,
      icon: "flag",
      onSelect: start,
    })),
    ...(support.isAvailable
      ? [
          {
            id: "account:support",
            label: i18n.t("support.title"),
            icon: "message-square",
            keywords: i18n.t("support.keywords").split(" "),
            onSelect: () => support.open(),
          },
        ]
      : []),
    { id: "account:sign-out", label: i18n.t("shell.signOut"), icon: "lock", onSelect: signOut },
  ];
}
