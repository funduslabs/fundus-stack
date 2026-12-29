import { Alert, Button, DialogBody, DialogFooter } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useMoveTeam } from "../hooks/useMoveTeam.ts";
import { useTeamErrorText } from "../hooks/useTeamErrorText.ts";
import type { IMoveTeamDialogProps } from "../interfaces/IMoveTeamDialogProps.ts";
import { InheritedRolesField } from "./InheritedRolesField.tsx";
import { TeamMoveField } from "./TeamMoveField.tsx";

/**
 * The new parent of a team, what its members inherit there, and the move.
 *
 * @param props The team as read, its parent, where it was dropped, and how to close the dialog.
 * @returns The form.
 */
export function MoveTeamForm(props: IMoveTeamDialogProps): JSX.Element {
  const { team, parent, target, onOpenChange } = props;
  const { i18n } = useHost();
  const t = useDirectoryText();
  const errorText = useTeamErrorText();
  const [parentId, setParentId] = useState(target === undefined ? parent?.id : target.parentId);
  const move = useMoveTeam(props);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    move.mutate({ parentId });
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <DialogBody className="flex flex-col gap-6">
        <TeamMoveField
          draft={{ parentId, handleParentChange: setParentId }}
          teamId={team.id}
          parent={parent}
        />
        <InheritedRolesField parentId={parentId} />
        {move.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.fixed("orgAccess.notSaved")}>
            {errorText(move.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={() => onOpenChange(false)}>
          {i18n.fixed("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={move.isPending} disabled={parentId === parent?.id}>
          {t.fixed("teamsMoveSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
