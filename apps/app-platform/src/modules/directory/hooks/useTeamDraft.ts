import { useState } from "react";
import type { ITeamDraft } from "../interfaces/ITeamDraft.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";

/**
 * The name and description of a team as typed: empty for a new team, as
 * read for a team to rename.
 *
 * @param props The team to create or to rename.
 * @returns The draft and what changes it.
 */
export function useTeamDraft(props: ITeamFormDialogProps): ITeamDraft {
  const [name, setName] = useState(props.mode === "edit" ? props.team.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.team.description : "");
  return {
    name,
    description,
    handleNameChange: (event) => setName(event.target.value),
    handleDescriptionChange: (event) => setDescription(event.target.value),
  };
}
