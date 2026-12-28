import { Badge, NavigationIcon } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IAssigneeBadgeProps } from "../interfaces/IAssigneeBadgeProps.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";

/**
 * A tag about one kind of assignee, with the icon the kind has in the sidebar.
 *
 * @param props The kind and the short text.
 * @returns The tag.
 */
export function AssigneeBadge({ type, children }: IAssigneeBadgeProps): JSX.Element {
  return (
    <Badge tone="data" className="text-fg tabular-nums">
      <NavigationIcon name={assigneeIconOf(type)} />
      {children}
    </Badge>
  );
}
