import type { ICommandMenuItem } from "@fundusstack/module-sdk/components";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import type { IModuleCommands } from "../interfaces/IModuleCommands.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";
import type { ISettingsSubPage } from "../interfaces/ISettingsSubPage.ts";
import { hostNavigationOf } from "./hostNavigationOf.ts";
import { navigationLabelOf } from "./navigationLabelOf.ts";

/** The sub-items of a page with settings, described by the name of that page. */
function settingsItemsOf(
  pages: readonly ISettingsSubPage[],
  look: Pick<ICommandMenuItem, "icon" | "description">,
  go: IOpenPath,
): ICommandMenuItem[] {
  return pages.map(({ name, path }) => ({ ...look, id: `page:${path}`, label: name, onSelect: go(path) }));
}

/**
 * The pages of the sidebar: the platform's main pages, the modules', then the organization's.
 *
 * @param host The host's state.
 * @param ofModules The modules the user can open and their navigation.
 * @param go Opens a path of the console.
 * @returns The items of the command menu.
 */
export function commandPageItemsOf(
  { i18n, session }: IHostContextValue,
  ofModules: IModuleCommands,
  go: IOpenPath,
): ICommandMenuItem[] {
  const hostItems = (entries: readonly IHostNavigationEntry[], description?: string): ICommandMenuItem[] =>
    entries.map((entry) => ({
      id: `page:${entry.id}`,
      label: navigationLabelOf(entry, i18n),
      ...(description === undefined ? {} : { description }),
      icon: entry.icon,
      onSelect: go(entry.path),
    }));
  const modulePages = ofModules.modules.flatMap((module) =>
    ofModules.navigationOf(module.slug).map((entry) => ({
      id: `page:${entry.key}`,
      label: i18n.pick(entry.label),
      description: module.name,
      icon: entry.icon,
      onSelect: go(entry.path),
    })),
  );
  return [
    ...hostItems(hostNavigationOf("main", session.permissions)),
    ...modulePages,
    ...hostItems(ofModules.organizationPages, i18n.t("shell.organization")),
    ...settingsItemsOf(
      ofModules.organizationSettings,
      { icon: "building", description: i18n.t("organization.title") },
      go,
    ),
    ...settingsItemsOf(
      ofModules.productSettings,
      { icon: "settings", description: i18n.t("shell.productSettings") },
      go,
    ),
  ];
}
