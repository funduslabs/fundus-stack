import type { ITeamMember } from "@fundusstack/platform-sdk";
import type { IDataTableProps } from "@fundusstack/module-sdk/components";
import { CornerDownRight, UserMinus } from "lucide-react";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import type { IUseTeamMemberRowActionsArgs } from "../interfaces/IUseTeamMemberRowActionsArgs.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useRemoveTeamMember } from "./useRemoveTeamMember.ts";

/**
 * The menu of a team's members: it moves the member to another team or removes them, which
 * waits while any removal is sent.
 *
 * @param args The team, whether the viewer may change its members, their names, and what moves one.
 * @returns The function that lists the actions of a member, or `undefined` without a menu.
 */
export function useTeamMemberRowActions({
  team,
  canManage,
  nameOf,
  onMove,
}: IUseTeamMemberRowActionsArgs): IDataTableProps<ITeamMember>["getRowActions"] {
  const t = useDirectoryText();
  const remove = useRemoveTeamMember(nameOf);
  const onError = useWriteErrorToast();
  if (!canManage) return undefined;
  return (member) => [
    {
      id: "move",
      label: t.fixed("teamsMoveTo"),
      icon: <CornerDownRight aria-hidden="true" />,
      onSelect: () => onMove({ member, name: nameOf(member), team }),
    },
    {
      id: "remove",
      label: t.fixed("membersRemove"),
      icon: <UserMinus aria-hidden="true" />,
      variant: "danger",
      isDisabled: remove.isPending,
      onSelect: () => remove.mutate({ teamId: team.id, members: [member] }, { onError }),
    },
  ];
}
