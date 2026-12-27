import type { ICommandMenuItem } from "@fundusstack/module-sdk/components";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import type { IModuleCommands } from "../interfaces/IModuleCommands.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";
import { hostNavigationOf } from "./hostNavigationOf.ts";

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
  const organization = i18n.t("shell.organization");
  const hostItems = (group: "main" | "organization"): ICommandMenuItem[] =>
    hostNavigationOf(group, session.permissions, ofModules.productSettings.length > 0).map((entry) => ({
      id: `page:${entry.id}`,
      label: i18n.t(entry.label),
      ...(group === "organization" ? { description: organization } : {}),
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
  const productSettings = ofModules.productSettings.map(({ slug, name, path }) => ({
    id: `page:product-settings:${slug}`,
    label: name,
    description: i18n.t("shell.productSettings"),
    icon: "settings",
    onSelect: go(path),
  }));
  return [...hostItems("main"), ...modulePages, ...hostItems("organization"), ...productSettings];
}
