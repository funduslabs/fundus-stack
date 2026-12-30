import { platformCommands, usePlugin, useSupport } from "@fundusstack/module-sdk";
import { useNavigate } from "@tanstack/react-router";
import type { ICommandGroups } from "../interfaces/ICommandGroups.ts";
import type { IModuleCommands } from "../interfaces/IModuleCommands.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";
import { commandAccountItemsOf } from "../services/commandAccountItemsOf.ts";
import { commandActionItemsOf } from "../services/commandActionItemsOf.ts";
import { commandPageItemsOf } from "../services/commandPageItemsOf.ts";
import { commandResultGroupOf } from "../services/commandResultGroupOf.ts";
import { useEntitySearch } from "./useEntitySearch.ts";
import { useHost } from "./useHost.ts";
import { useModuleNavigation } from "./useModuleNavigation.ts";
import { useOpenAccount } from "./useOpenAccount.ts";
import { useOpenModules } from "./useOpenModules.ts";
import { useOrganizationNavigation } from "./useOrganizationNavigation.ts";
import { useSettingsSubPages } from "./useSettingsSubPages.ts";
import { useTours } from "./useTours.ts";

/**
 * The command menu's groups for what the user typed: the actions of the
 * platform and the commands of the modules, every page of the
 * sidebar (and the modules' navigation), the account, and the objects the
 * platform found. Only what the user's permissions show; the API decides.
 *
 * @param search What the user typed.
 * @returns The groups, in this order, and whether a search is running.
 */
export function useCommandGroups(search: string): ICommandGroups {
  const host = useHost();
  const navigate = useNavigate();
  const openAccount = useOpenAccount();
  const tours = useTours();
  const support = useSupport();
  const { results, isSearching } = useEntitySearch(search);
  const ofModules: IModuleCommands = {
    modules: useOpenModules(),
    navigationOf: useModuleNavigation(),
    commands: usePlugin(platformCommands),
    organizationPages: useOrganizationNavigation(),
    ...useSettingsSubPages(),
  };
  const go: IOpenPath = (path, params) => () =>
    void navigate({ to: path, ...(params === undefined ? {} : { search: params }) });
  const { i18n } = host;
  return {
    groups: [
      {
        id: "actions",
        heading: i18n.t("commandMenu.groups.actions"),
        items: commandActionItemsOf(host, ofModules, go),
      },
      {
        id: "pages",
        heading: i18n.t("commandMenu.groups.pages"),
        items: commandPageItemsOf(host, ofModules, go),
      },
      {
        id: "account",
        heading: i18n.t("commandMenu.groups.account"),
        items: commandAccountItemsOf({ host, tours, support, openAccount }),
      },
      ...results.map((found) => commandResultGroupOf(found, i18n, go)),
    ],
    isSearching,
  };
}
