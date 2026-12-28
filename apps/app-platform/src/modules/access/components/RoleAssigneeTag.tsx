import { HoverPopover } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRoleAssigneeTagProps } from "../interfaces/IRoleAssigneeTagProps.ts";
import { AssigneeBadge } from "./AssigneeBadge.tsx";
import { RoleHolders } from "./RoleHolders.tsx";

/**
 * How many of one kind hold a role, as a tag that opens a panel with who they are.
 *
 * @param props The role, the kind, the number and the text in words.
 * @returns The tag.
 */
export function RoleAssigneeTag({ label, ...holders }: IRoleAssigneeTagProps): JSX.Element {
  const t = useAccessText();
  const title = t("rolesAssigneesTooltip", { assignees: label });
  const tag = (
    <button type="button" aria-label={title} className="flex w-fit cursor-pointer rounded-sm focus-ring">
      <AssigneeBadge type={holders.type}>{holders.count}</AssigneeBadge>
    </button>
  );
  return (
    <HoverPopover trigger={tag} title={title} className="w-72">
      <RoleHolders {...holders} />
    </HoverPopover>
  );
}
