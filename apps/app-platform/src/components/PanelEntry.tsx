import { NavigationIcon } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IPanelEntryProps } from "../interfaces/IPanelEntryProps.ts";

/**
 * A person, team or role in the panel of a tag, with the icon of its kind; it opens its page.
 *
 * @param props Where it leads, its icon, name and hint.
 * @returns The entry.
 */
export function PanelEntry({ to, icon, name, hint }: IPanelEntryProps): JSX.Element {
  return (
    <RouterLink
      to={to}
      className="flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-hover focus-ring-inset"
    >
      <span className="shrink-0 text-fg-muted [&_svg]:size-4">
        <NavigationIcon name={icon} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-base leading-5 font-medium">{name}</span>
        <span className="text-sm leading-snug text-fg-muted empty:hidden">{hint}</span>
      </span>
    </RouterLink>
  );
}
