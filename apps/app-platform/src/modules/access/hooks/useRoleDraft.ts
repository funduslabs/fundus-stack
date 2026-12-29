import { useState } from "react";
import type { IRoleDraft } from "../interfaces/IRoleDraft.ts";
import type { IRoleFormDialogProps } from "../interfaces/IRoleFormDialogProps.ts";
import { useIsRoleNameTaken } from "./useIsRoleNameTaken.ts";

/**
 * The name and description of a role while the user edits them, empty for a new role.
 *
 * @param props The role to create or to rename.
 * @returns The draft.
 */
export function useRoleDraft(props: IRoleFormDialogProps): IRoleDraft {
  const current = props.mode === "edit" ? props.role : undefined;
  const [name, onNameChange] = useState(current?.name ?? "");
  const [description, onDescriptionChange] = useState(current?.description ?? "");
  const isNameTaken = useIsRoleNameTaken(name, current?.name);
  return { name, description, isNameTaken, onNameChange, onDescriptionChange };
}
