import type { IAssignee } from "@fundusstack/platform-sdk";
import { HOST_NAVIGATION } from "../constants/HOST_NAVIGATION.ts";

/**
 * The icon of a kind of assignee: the one its page has in the sidebar.
 *
 * @param type The kind.
 * @returns A name of the icon set of `NavigationIcon`.
 */
export function assigneeIconOf(type: IAssignee["type"]): string {
  return HOST_NAVIGATION.find((entry) => entry.id === type)?.icon ?? "";
}
