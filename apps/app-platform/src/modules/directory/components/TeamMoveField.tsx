import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamMoveFieldProps } from "../interfaces/ITeamMoveFieldProps.ts";
import { TeamParentField } from "./TeamParentField.tsx";

/**
 * The parent of a team. For an existing one a warning shows once another is chosen: moving a team changes
 * the roles its members inherit.
 *
 * @param props The draft, the team and its parent as read.
 * @returns The field and the warning.
 */
export function TeamMoveField({ draft, teamId, parent }: ITeamMoveFieldProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <>
      <TeamParentField
        parentId={draft.parentId}
        initial={parent}
        {...(teamId !== undefined && { movedId: teamId })}
        onParentChange={draft.handleParentChange}
      />
      {teamId !== undefined && draft.parentId !== parent?.id && (
        <Alert tone="warning" title={t.fixed("teamsMoveTitle")}>
          {t.fixed("teamsMoveWarning")}
        </Alert>
      )}
    </>
  );
}
