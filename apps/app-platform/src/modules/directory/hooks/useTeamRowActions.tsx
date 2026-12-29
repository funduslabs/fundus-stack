import type { IRowAction } from "@fundusstack/module-sdk/components";
import { CornerDownRight, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import type { ITeamRowActionKind } from "../interfaces/ITeamRowActionKind.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The menu of a team in a list, for holders of `platform.manage_teams`:
 * adding members, a subteam below it, editing, moving and deleting it, as on the team's page.
 *
 * @param isManaged Whether a directory maintains the team: it is deleted there.
 * @param onChoose Called with the action chosen.
 * @returns The actions; none for other viewers.
 */
export function useTeamRowActions(
  isManaged: boolean,
  onChoose: (kind: ITeamRowActionKind) => void,
): readonly IRowAction[] {
  const t = useDirectoryText();
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  if (!canManage) return [];
  return [
    {
      id: "add-members",
      label: t.fixed("teamsAddMember"),
      icon: <UserPlus aria-hidden="true" />,
      onSelect: () => onChoose("add-members"),
    },
    {
      id: "create-subteam",
      label: t.fixed("teamsCreateSubteam"),
      icon: <Plus aria-hidden="true" />,
      onSelect: () => onChoose("create-subteam"),
    },
    {
      id: "edit",
      label: t.fixed("teamsEdit"),
      icon: <Pencil aria-hidden="true" />,
      onSelect: () => onChoose("edit"),
    },
    {
      id: "move",
      label: t.fixed("teamsMoveTo"),
      icon: <CornerDownRight aria-hidden="true" />,
      onSelect: () => onChoose("move"),
    },
    ...(isManaged ? [] : [deleteActionOf(t("teamsDelete"), () => onChoose("delete"))]),
  ];
}

/** The action that deletes the team. */
function deleteActionOf(label: string, onSelect: () => void): IRowAction {
  return { id: "delete", label, icon: <Trash2 aria-hidden="true" />, variant: "danger", onSelect };
}
