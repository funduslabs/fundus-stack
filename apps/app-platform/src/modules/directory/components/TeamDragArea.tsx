import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useRowDialog } from "../../../hooks/useRowDialog.ts";
import type { IDraggedEntry } from "../interfaces/IDraggedEntry.ts";
import type { ITeamDrag } from "../interfaces/ITeamDrag.ts";
import type { ITeamDragAreaProps } from "../interfaces/ITeamDragAreaProps.ts";
import type { ITeamMove } from "../interfaces/ITeamMove.ts";
import { TeamDragContext } from "../providers/TeamDragContext.ts";
import { TeamDropDialog } from "./TeamDropDialog.tsx";
import { TopLevelDropZone } from "./TopLevelDropZone.tsx";

/**
 * Lets holders of `platform.manage_teams` drag the teams of a tree below other teams or to the top level, and
 * members to other teams. A drop opens the dialog that moves them; nothing changes before it is confirmed.
 *
 * @param props The tree.
 * @returns The tree, the place for the top level while a subteam is dragged, and the dialog.
 */
export function TeamDragArea({ children }: ITeamDragAreaProps): JSX.Element {
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const [dragged, setDragged] = useState<IDraggedEntry>();
  const { choice, choose, id, state } = useRowDialog<ITeamMove>();
  const drag: ITeamDrag = {
    dragged,
    // A frame later: the browser takes its picture of the row first.
    start: (entry) => void requestAnimationFrame(() => setDragged(entry)),
    end: () => void requestAnimationFrame(() => setDragged(undefined)),
    drop: (target) => {
      if (dragged !== undefined) choose({ dragged, target });
    },
  };
  const isSubteam = dragged?.kind === "team" && dragged.team.parentId != null;
  return (
    <TeamDragContext.Provider value={canManage ? drag : undefined}>
      {children}
      {isSubteam && <TopLevelDropZone onDrop={() => drag.drop(undefined)} />}
      {choice !== undefined && <TeamDropDialog key={id} move={choice} {...state} />}
    </TeamDragContext.Provider>
  );
}
