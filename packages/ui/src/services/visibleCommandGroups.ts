import type { ICommandMenuGroup } from "../interfaces/ICommandMenuGroup.ts";
import { commandMenuMatches } from "./commandMenuMatches.ts";

/**
 * The groups of a `CommandMenu` with the items that match the search; a
 * group with `shouldFilter: false` keeps all of its items, and empty groups
 * are left out.
 *
 * @param groups The groups of the menu.
 * @param search What the user typed.
 * @returns The groups to show.
 */
export function visibleCommandGroups(
  groups: readonly ICommandMenuGroup[],
  search: string,
): ICommandMenuGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items:
        group.shouldFilter === false
          ? group.items
          : group.items.filter((item) => commandMenuMatches(item, search)),
    }))
    .filter((group) => group.items.length > 0);
}
