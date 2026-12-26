import { Button, DialogFooter } from "@fundusstack/module-sdk/components";
import { type FormEvent, type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useSaveTeam } from "../hooks/useSaveTeam.ts";
import { useTeamDraft } from "../hooks/useTeamDraft.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";
import { TeamFormFields } from "./TeamFormFields.tsx";

/**
 * The name and description of a team and their submission.
 *
 * @param props The team to create or to rename, and how to close the dialog.
 * @returns The form.
 */
export function TeamForm(props: ITeamFormDialogProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const draft = useTeamDraft(props);
  // The version the draft started from: a change made meanwhile is refused (`412`), never overwritten.
  const [etag] = useState(props.mode === "edit" ? props.etag : undefined);
  const write = useSaveTeam(props, etag);
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    write.mutate({ name: draft.name.trim(), description: draft.description.trim() });
  }
  function handleCancel(): void {
    props.onOpenChange(false);
  }
  return (
    <form className="contents" onSubmit={handleSubmit}>
      <TeamFormFields
        name={draft.name}
        description={draft.description}
        error={write.error}
        onNameChange={draft.handleNameChange}
        onDescriptionChange={draft.handleDescriptionChange}
      />
      <DialogFooter>
        <Button type="button" onClick={handleCancel}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={write.isPending}
          disabled={draft.name.trim() === ""}
        >
          {props.mode === "edit" ? i18n.t("orgAccess.save") : t("teamsCreate")}
        </Button>
      </DialogFooter>
    </form>
  );
}
