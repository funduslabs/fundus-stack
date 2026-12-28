import { cn, RowContextMenu, RowMenu } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import { useRowDialog } from "../../../hooks/useRowDialog.ts";
import { SYNCED_ROW_CLASSES } from "../constants/SYNCED_ROW_CLASSES.ts";
import { TEAM_ROW_CLASSES } from "../constants/TEAM_ROW_CLASSES.ts";
import { usePrincipalSelection } from "../hooks/usePrincipalSelection.ts";
import type { ITeamRowActionKind } from "../interfaces/ITeamRowActionKind.ts";
import type { ITeamRowProps } from "../interfaces/ITeamRowProps.ts";
import { useTeamRowActions } from "../hooks/useTeamRowActions.tsx";
import { useTeamRowDrag } from "../hooks/useTeamRowDrag.ts";
import { RowGrip } from "./RowGrip.tsx";
import { SyncedBadge } from "./SyncedBadge.tsx";
import { TeamName } from "./TeamName.tsx";
import { TeamRowDialog } from "./TeamRowDialog.tsx";
import { TeamTags } from "./TeamTags.tsx";

/**
 * One team in a list: a click opens it, its menu or a right click offers its actions. In a
 * `TeamDragArea` it can be dragged onto other teams.
 *
 * @param props The team, the search to mark and whether a drop would go to the team.
 * @returns The row and the dialog of the action chosen last.
 */
export function TeamRow({ team, search, isDropTarget }: ITeamRowProps): JSX.Element {
  const isManaged = team.managedBy != null;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dialog = useRowDialog<ITeamRowActionKind>();
  const drag = useTeamRowDrag(team);
  const actions = useTeamRowActions(isManaged, dialog.choose);
  const { isSelected } = usePrincipalSelection({ type: "teams", id: team.id });
  const name = team.name ?? team.id;
  return (
    <>
      <RowContextMenu actions={actions} onOpenChange={setIsMenuOpen}>
        <div
          {...drag.rowProps}
          className={cn(TEAM_ROW_CLASSES, "group/row", {
            [SYNCED_ROW_CLASSES]: isManaged,
            "bg-hover": isMenuOpen,
            "border-accent bg-selected": isSelected,
            "opacity-50": drag.isDragged,
            "border-accent bg-accent-subtle": isDropTarget,
          })}
        >
          <RowGrip icon={assigneeIconOf("teams")} isDraggable={drag.isDraggable} />
          <TeamName team={team} search={search} />
          {isManaged && <SyncedBadge type="teams" />}
          <span className="ms-auto flex shrink-0 items-center gap-2">
            <TeamTags team={team} />
            <RowMenu label={name} actions={actions} onOpenChange={setIsMenuOpen} className="relative z-1" />
          </span>
        </div>
      </RowContextMenu>
      {dialog.choice !== undefined && (
        <TeamRowDialog key={dialog.id} team={{ id: team.id, name }} kind={dialog.choice} {...dialog.state} />
      )}
    </>
  );
}
