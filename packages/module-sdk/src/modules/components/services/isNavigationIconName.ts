import { NAVIGATION_ICONS } from "../constants/NAVIGATION_ICONS.ts";
import type { INavigationIconName } from "../interfaces/INavigationIconName.ts";

/**
 * Whether a name belongs to the icon set.
 *
 * @param name A name from a product manifest.
 * @returns `true` if `NavigationIcon` has an icon of that name.
 */
export function isNavigationIconName(name: string): name is INavigationIconName {
  return Object.hasOwn(NAVIGATION_ICONS, name);
}
