import { Button, DialogFooter } from "@fundusstack/ui";
import { type ChangeEvent, type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import { TeamFormFields } from "./TeamFormFields.tsx";
import { useSaveTeam } from "../hooks/useSaveTeam.ts";

/**
 * The name and description of a team and their submission.
 *
 * @param props The team to create or to rename, and how to close the dialog.
 * @returns The form.
 */
export function TeamForm(props: ITeamFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const [name, setName] = useState(props.mode === "edit" ? props.team.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.team.description : "");
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const write = useSaveTeam(props, etag);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ name: name.trim(), description: description.trim() });
  }
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    setDescription(event.target.value);
  }
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <TeamFormFields
        name={name}
        description={description}
        error={write.error}
        onNameChange={handleNameChange}
        onDescriptionChange={handleDescriptionChange}
      />
      <DialogFooter>
        <Button type="button" onClick={handleCancel}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending} disabled={name.trim() === ""}>
          {props.mode === "edit" ? i18n.t("orgAccess.save") : i18n.t("orgAccess.teams.create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
