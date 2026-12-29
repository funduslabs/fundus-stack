import { useState } from "react";
import type { ITeamDraft } from "../interfaces/ITeamDraft.ts";
import type { ITeamFormDialogProps } from "../interfaces/ITeamFormDialogProps.ts";

/**
 * A team as typed: empty for a new team but for the parent it is created from, as read for a team to edit.
 *
 * @param props The team to create or to edit.
 * @returns The draft and what changes it.
 */
export function useTeamDraft(props: ITeamFormDialogProps): ITeamDraft {
  const [name, setName] = useState(props.mode === "edit" ? props.team.name : "");
  const [description, setDescription] = useState(props.mode === "edit" ? props.team.description : "");
  const [parentId, setParentId] = useState(props.parent?.id);
  const [memberKeys, setMemberKeys] = useState<readonly string[]>([]);
  const [roleIds, setRoleIds] = useState<readonly string[]>([]);
  return {
    name,
    description,
    parentId,
    memberKeys,
    roleIds,
    handleNameChange: (event) => setName(event.target.value),
    handleDescriptionChange: (event) => setDescription(event.target.value),
    handleParentChange: setParentId,
    handleMembersChange: setMemberKeys,
    handleRolesChange: setRoleIds,
  };
}
