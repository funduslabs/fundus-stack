import { Form } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useSaveTeam } from "../hooks/useSaveTeam.ts";
import { useTeamDraft } from "../hooks/useTeamDraft.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import { teamSubmissionOf } from "../services/teamSubmissionOf.ts";
import { InheritedRolesField } from "./InheritedRolesField.tsx";
import { TeamCreationFields } from "./TeamCreationFields.tsx";
import { TeamFormFields } from "./TeamFormFields.tsx";
import { TeamFormFooter } from "./TeamFormFooter.tsx";
import { TeamMoveField } from "./TeamMoveField.tsx";

/**
 * The name, description and parent of a team, for a new one also its members and roles, and their submission.
 *
 * @param props The team to create or to edit, and how to close the dialog.
 * @returns The form.
 */
export function TeamForm(props: ITeamFormDialogProps): JSX.Element {
  const draft = useTeamDraft(props);
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const teamId = props.mode === "edit" ? props.team.id : undefined;
  const write = useSaveTeam(props, etag);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (draft.name.trim() !== "" && !write.isPending) write.mutate(teamSubmissionOf(draft));
  }
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <Form className="contents" onSubmit={handleSubmit}>
      <TeamFormFields
        parentField={<TeamMoveField draft={draft} teamId={teamId} parent={props.parent} />}
        name={draft.name}
        description={draft.description}
        isManaged={props.mode === "edit" && props.team.isManaged}
        error={write.error}
        onNameChange={draft.handleNameChange}
        onDescriptionChange={draft.handleDescriptionChange}
      >
        {props.mode === "create" ? (
          <TeamCreationFields draft={draft} />
        ) : (
          <InheritedRolesField parentId={draft.parentId} />
        )}
      </TeamFormFields>
      <TeamFormFooter isEditing={props.mode === "edit"} isSaving={write.isPending} onCancel={handleCancel} />
    </Form>
  );
}
