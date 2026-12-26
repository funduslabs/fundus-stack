import type { ICommandMenuGroup } from "@fundusstack/module-sdk/components";
import type { IEntityResults } from "../interfaces/IEntityResults.ts";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";
import type { IOpenPath } from "../interfaces/IOpenPath.ts";

/**
 * The objects of one kind the platform found, shown as found.
 *
 * @param results The kind and what it found.
 * @param i18n The host's texts.
 * @param go Opens a path of the console.
 * @returns The group of the command menu.
 */
export function commandResultGroupOf(
  { search, hits }: IEntityResults,
  i18n: IHostI18n,
  go: IOpenPath,
): ICommandMenuGroup {
  return {
    id: search.id,
    heading: search.heading(i18n),
    shouldFilter: false,
    items: hits.map((hit) => ({
      id: `${search.id}:${hit.id}`,
      label: hit.label,
      ...(hit.description === undefined ? {} : { description: hit.description }),
      icon: search.icon,
      onSelect: go(hit.path, hit.search),
    })),
  };
}
