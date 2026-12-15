import { Circle } from "lucide-react";
import type { JSX } from "react";
import { NAVIGATION_ICONS } from "../constants/NAVIGATION_ICONS.ts";
import type { INavigationIconProps } from "../interfaces/INavigationIconProps.ts";
import { isNavigationIconName } from "../services/isNavigationIconName.ts";

/**
 * An icon of the set by name, decorative (`aria-hidden`): the navigation
 * entry next to it carries the text.
 */
export function NavigationIcon({ name, ...props }: INavigationIconProps): JSX.Element {
  const Icon = isNavigationIconName(name) ? NAVIGATION_ICONS[name] : Circle;
  return <Icon aria-hidden="true" data-icon={name} {...props} />;
}
