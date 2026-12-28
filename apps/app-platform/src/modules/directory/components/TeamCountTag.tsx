import { Badge, HoverPopover, NavigationIcon } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { HOST_NAVIGATION } from "../../../constants/HOST_NAVIGATION.ts";
import type { ITeamCountTagProps } from "../interfaces/ITeamCountTagProps.ts";

/**
 * How many of something a team has, as a tag with the icon it has in the
 * sidebar. The tag opens a panel that lists them.
 *
 * @param props The number, what it counts and the content of the panel.
 * @returns The tag, or nothing for none.
 */
export function TeamCountTag(props: ITeamCountTagProps): JSX.Element | null {
  const { navigationId, count, label, children } = props;
  if (count === 0) return null;
  const icon = HOST_NAVIGATION.find((entry) => entry.id === navigationId)?.icon ?? "";
  const tag = (
    <button type="button" aria-label={label} className="flex w-fit cursor-pointer rounded-sm focus-ring">
      <Badge tone="data" className="text-fg tabular-nums">
        <NavigationIcon name={icon} />
        {count}
      </Badge>
    </button>
  );
  return (
    <span className="relative z-1">
      <HoverPopover trigger={tag} title={label} className="w-72">
        {children}
      </HoverPopover>
    </span>
  );
}
