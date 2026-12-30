import type { ICommandMenuItem } from "@fundusstack/module-sdk/components";
import { HOST_ACTIONS } from "../constants/HOST_ACTIONS.ts";
import type { IHostAction } from "../interfaces/IHostAction.ts";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import type { IModuleCommands } from "../interfaces/IModuleCommands.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";
import { isPermitted } from "./isPermitted.ts";

/** Words of a text for the search, e.g. the translated keywords of an action. */
const wordsOf = (text: string): string[] => text.split(/\s+/u).filter(Boolean);

/**
 * The platform's actions the user may take, then the commands of the modules the user can open.
 *
 * @param host The host's state.
 * @param ofModules The modules the user can open and their commands.
 * @param go Opens a path of the console.
 * @returns The items of the command menu.
 */
export function commandActionItemsOf(
  { i18n, session }: IHostContextValue,
  ofModules: IModuleCommands,
  go: IOpenPath,
): ICommandMenuItem[] {
  const actions: readonly IHostAction[] = HOST_ACTIONS;
  const platform = actions
    .filter((action) => isPermitted(action, session.permissions))
    .map((action) => ({
      id: `action:${action.id}`,
      label: i18n.t(action.label),
      icon: action.icon,
      keywords: wordsOf(i18n.t(action.keywords)),
      onSelect: go(action.path, { action: action.action }),
    }));
  const modules = ofModules.commands.flatMap(({ key, module, meta }) => {
    if (!ofModules.modules.some((open) => open.slug === module.slug)) return [];
    return [
      {
        id: `command:${key}`,
        label: i18n.pick(meta.label),
        description: module.name,
        icon: meta.icon,
        keywords: meta.keywords === undefined ? [] : wordsOf(i18n.pick(meta.keywords)),
        onSelect: go(
          `/${module.slug}${meta.path}`,
          meta.action === undefined ? undefined : { action: meta.action },
        ),
      },
    ];
  });
  return [...platform, ...modules];
}
