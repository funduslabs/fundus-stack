import type { IAssignee } from "@fundusstack/platform-sdk";
import type { ReactNode } from "react";

/** Props of `AssigneeBadge`. */
export interface IAssigneeBadgeProps {
  /** The kind of assignee; its icon in the sidebar is the tag's. */
  readonly type: IAssignee["type"];
  /** The short text next to the icon, usually a number. */
  readonly children: ReactNode;
}
